"""Load Android Studio project data into the disposable build filesystem."""

import io
import json
from pathlib import Path
import re
import stat
import zipfile

MAX_EXPANDED = 48 * 1024 * 1024
MAX_FILES = 500
PATH_PART = re.compile(r"[.A-Za-z0-9_@()+ -]{1,100}")
IGNORED = {".git", ".gradle", ".idea", "build", "node_modules", "local.properties"}


def checked_path(name):
    if len(name) > 240:
        raise ValueError("Project path is too long.")
    parts = name.split("/")
    if any(part in {".", ".."} or not PATH_PART.fullmatch(part) for part in parts):
        raise ValueError("Project contains an unsafe file path.")
    return parts


def write_file(root, name, content):
    parts = checked_path(name)
    if any(part in IGNORED for part in parts):
        return
    target = root.joinpath(*parts)
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open("xb") as destination:
        destination.write(content)


def load_zip(root, data):
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        entries = archive.infolist()
        if len(entries) > MAX_FILES or sum(entry.file_size for entry in entries) > MAX_EXPANDED:
            raise ValueError("ZIP exceeds the project file count or expanded size limit.")
        files = []
        names = set()
        for entry in entries:
            name = entry.orig_filename.rstrip("/")
            parts = checked_path(name)
            kind = stat.S_IFMT(entry.external_attr >> 16)
            if entry.flag_bits & 1 or kind not in (0, stat.S_IFREG, stat.S_IFDIR):
                raise ValueError("ZIP contains an encrypted or non-regular file.")
            folded = name.casefold()
            if folded in names:
                raise ValueError("ZIP contains duplicate paths.")
            names.add(folded)
            if not entry.is_dir() and not any(part in IGNORED for part in parts):
                files.append((entry, parts))
        flat = {"/".join(parts) for _, parts in files}
        wrapped = files and not flat.intersection({"settings.gradle", "settings.gradle.kts"})
        wrapped = wrapped and len({parts[0] for _, parts in files}) == 1 and all(len(parts) > 1 for _, parts in files)
        for entry, parts in files:
            write_file(root, "/".join(parts[1:] if wrapped else parts), archive.read(entry))


def load_json(root, files):
    if not isinstance(files, dict) or not 1 <= len(files) <= MAX_FILES:
        raise ValueError("Submit a map of project paths to source text.")
    total = 0
    seen = set()
    for name, source in files.items():
        if not isinstance(source, str):
            raise ValueError("Project source must be text.")
        if name.casefold() in seen:
            raise ValueError("Project contains duplicate paths.")
        seen.add(name.casefold())
        content = source.encode()
        total += len(content)
        if total > MAX_EXPANDED:
            raise ValueError("Project exceeds the source size limit.")
        write_file(root, name, content)


def package_project(root, mode, data):
    root.mkdir(parents=True)
    if mode == "zip":
        load_zip(root, data)
    elif mode == "json":
        load_json(root, json.loads(data))
    else:
        raise ValueError("Unsupported project upload format.")
    if not any((root / name).is_file() for name in ("settings.gradle", "settings.gradle.kts")):
        raise ValueError("Project must contain settings.gradle or settings.gradle.kts.")
    if not any((root / "app" / name).is_file() for name in ("build.gradle", "build.gradle.kts")):
        raise ValueError("Project must include the app Gradle module.")
