#!/usr/bin/env python3
"""Build with the image toolchain and write only the resulting APK to stdout."""

import os
from pathlib import Path
import shutil
import subprocess
import sys
from zipfile import BadZipFile

from project import package_project

ROOT = Path("/scratch/project")
MAX_UPLOAD = 16 * 1024 * 1024
MAX_APK = 64 * 1024 * 1024


def main():
    payload = sys.stdin.buffer.read(MAX_UPLOAD + 1)
    if not payload or len(payload) > MAX_UPLOAD:
        raise ValueError("Provide a project under 16 MiB.")
    package_project(ROOT, sys.argv[1], payload)
    cache = Path("/scratch/gradle")
    shutil.copytree("/opt/moboui-gradle/caches/modules-2", cache / "caches/modules-2",
                    ignore=shutil.ignore_patterns("*.lock", "gc.properties"))
    home = Path("/scratch/home")
    home.mkdir()
    subprocess.run(
        ["gradle", "--offline", "--no-daemon", "--console=plain", "--max-workers=2", ":app:assembleDebug"],
        cwd=ROOT, env={**os.environ, "GRADLE_USER_HOME": str(cache), "HOME": str(home),
                       "ANDROID_USER_HOME": str(home / ".android")},
        check=True, stdin=subprocess.DEVNULL, stdout=sys.stderr,
    )
    out = ROOT / "app/build/outputs/apk"
    artifacts = sorted(path for path in out.glob("**/*-debug.apk")
                       if path.is_file() and path.resolve().is_relative_to(ROOT.resolve()))
    if len(artifacts) != 1 or artifacts[0].stat().st_size > MAX_APK:
        raise ValueError("The build must produce one standalone debug APK under 64 MiB.")
    with artifacts[0].open("rb") as artifact:
        shutil.copyfileobj(artifact, sys.stdout.buffer)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, BadZipFile, RuntimeError, subprocess.CalledProcessError) as error:
        print(f"Android build failed: {error}", file=sys.stderr)
        sys.exit(1)
