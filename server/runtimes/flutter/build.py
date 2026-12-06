"""Compile untrusted Dart only inside a restricted, offline Docker worker."""
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time

work = pathlib.Path('/work')
project = work / 'project'
output = work / 'output'
for attempt in range(120):
    if pathlib.Path('/input/project.json').exists():
        break
    time.sleep(0.25)
request = json.loads(pathlib.Path('/input/project.json').read_text())
os.makedirs('/work/home', exist_ok=True)
# The image's artifact cache is complete and immutable; each job owns its project.
# Flutter uses this flag for nested invocations that must not acquire SDK locks.
os.environ['FLUTTER_ALREADY_LOCKED'] = 'true'
# Invoke the prebuilt tool snapshot directly: the shell launcher writes SDK locks.
flutter = ['/opt/flutter/bin/cache/dart-sdk/bin/dart', '/opt/flutter/bin/cache/flutter_tools.snapshot']
shutil.copytree('/opt/template', project, ignore=shutil.ignore_patterns('build', '.git'))
for name, source in request['files'].items():
    if not re.fullmatch(r'lib/[a-zA-Z0-9_/-]+\.dart', name) or '..' in name:
        raise ValueError('Unsafe Dart source path')
    target = project / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(source)

output.mkdir()
def publish():
    # Keep tmpfs mounted until the API finishes extracting bounded artifacts.
    print('\n' + request['completionMarker'], flush=True)
    while True:
        time.sleep(60)

if request.get('mode') == 'format':
    subprocess.run(['/opt/flutter/bin/cache/dart-sdk/bin/dart', 'format', 'lib'], cwd=project, check=True)
    (output / 'formatted.json').write_text(json.dumps({name: (project / name).read_text() for name in request['files']}))
    publish()

# Framework errors are often caught by Flutter rather than window.onerror.
# Forward them explicitly, and acknowledge running only after the first frame.
(project / 'lib' / '__moboui_runner.dart').write_text('''import 'dart:async';
import 'dart:js_interop';
import 'dart:ui';
import 'package:flutter/widgets.dart';
import 'main.dart' as user;
@JS('__MOBOUI_READY__') external void previewReady();
@JS('__MOBOUI_ERROR__') external void previewError(JSString message);
void report(Object error, StackTrace stack) => previewError('$error\\n$stack'.toJS);
void main() {
  runZonedGuarded(() {
    WidgetsFlutterBinding.ensureInitialized();
    FlutterError.onError = (details) { report(details.exception, details.stack ?? StackTrace.current); };
    PlatformDispatcher.instance.onError = (error, stack) { report(error, stack); return true; };
    user.main();
    WidgetsBinding.instance.addPostFrameCallback((_) => previewReady());
  }, report);
}
''')

(project / 'web' / 'index.html').write_text('''<!DOCTYPE html><html><head><base href="./"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MoboUI Flutter preview</title></head><body><script src="moboui-bridge.js"></script><script src="flutter_bootstrap.js" async></script></body></html>''')
(project / 'web' / 'flutter_bootstrap.js').write_text('''{{flutter_js}}
{{flutter_build_config}}
const config = {canvasKitBaseUrl: 'canvaskit/', fontFallbackBaseUrl: 'assets/fonts/', entrypointBaseUrl: './'};
_flutter.loader.load({config, onEntrypointLoaded: async function(initializer) {
  try { const runner = await initializer.initializeEngine(config); await runner.runApp(); }
  catch (error) { window.__MOBOUI_ERROR__(error); }
}}).catch(error => window.__MOBOUI_ERROR__(error));
''')
# Template package roots are absolute for SDK/cache dependencies and relative
# for this project. Keep that locked resolution; pub get writes global state.
config_path = project / '.dart_tool' / 'package_config.json'
config = json.loads(config_path.read_text())
for package in config['packages']:
    if package['name'] == 'moboui_preview':
        package['rootUri'] = '../'
config_path.write_text(json.dumps(config))
subprocess.run(flutter + ['build', 'web', '--target', 'lib/__moboui_runner.dart', '--release', '--no-pub', '--no-web-resources-cdn', '--no-wasm-dry-run'], cwd=project, check=True)
shutil.copytree(project / 'build' / 'web', output, dirs_exist_ok=True)
publish()
