/**
 * Compile and exercise ONLY the trusted examples committed to this repository.
 * This developer check is not a preview service and must never accept user code.
 * Requires Node 22.18+ and a locally installed Flutter SDK for --flutter.
 */
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { getExamples } from '../lib/playground/examples.ts'

if (!process.argv.includes('--flutter')) {
  console.log('Usage: node scripts/playground-smoke.mjs --flutter [--keep]')
  console.log('Runs real Flutter widget tests and release web builds for the trusted shipped examples.')
  process.exit(0)
}

const work = await mkdtemp(join(tmpdir(), 'moboui-trusted-examples-'))
const results = []

function flutter(args, expectedFailure = false) {
  if (args.some(argument => !/^[a-zA-Z0-9_./-]+$/.test(argument))) {
    throw new Error('The trusted smoke runner only accepts its fixed Flutter arguments.')
  }
  const windows = process.platform === 'win32'
  const result = spawnSync(windows ? 'cmd.exe' : 'flutter', windows ? ['/d', '/s', '/c', `flutter ${args.join(' ')}`] : args, {
    cwd: work,
    encoding: 'utf8',
    timeout: 240_000,
    maxBuffer: 12 * 1024 * 1024,
    env: { ...process.env, CI: 'true', FLUTTER_SUPPRESS_ANALYTICS: 'true' },
  })
  const output = (result.stdout ?? '') + (result.stderr ?? '')
  if (result.error || (expectedFailure ? result.status === 0 : result.status !== 0)) {
    throw new Error(`flutter ${args.join(' ')} failed the expected outcome.\n${result.error ?? ''}\n${output}`)
  }
  return output
}

const widgetTests = {
  counter: `
  testWidgets('counter increments, decrements, and resets', (tester) async {
    app.main();
    await tester.pumpAndSettle();
    expect(find.text('Count: 0'), findsOneWidget);
    await tester.tap(find.text('Increment'));
    await tester.pumpAndSettle();
    expect(find.text('Count: 1'), findsOneWidget);
    await tester.tap(find.text('Decrement'));
    await tester.pumpAndSettle();
    expect(find.text('Count: 0'), findsOneWidget);
    await tester.tap(find.text('Increment'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Reset count'));
    await tester.pumpAndSettle();
    expect(find.text('Count: 0'), findsOneWidget);
  });`,
  login: `
  testWidgets('login validates invalid and valid inputs', (tester) async {
    app.main();
    await tester.pumpAndSettle();
    await tester.tap(find.text('Validate form'));
    await tester.pumpAndSettle();
    expect(find.text('Enter a valid email address.'), findsOneWidget);
    expect(find.text('Use at least 8 characters.'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField).at(0), 'builder@example.com');
    await tester.enterText(find.byType(TextFormField).at(1), 'long-password');
    await tester.tap(find.text('Validate form'));
    await tester.pumpAndSettle();
    expect(find.text('Form validated. This demo does not sign you in.'), findsOneWidget);
  });`,
  showcase: `
  testWidgets('showcase saves cards, changes density, and scrolls', (tester) async {
    app.main();
    await tester.pumpAndSettle();
    expect(find.text('0 saved ideas'), findsOneWidget);
    await tester.tap(find.text('Save idea').first);
    await tester.pumpAndSettle();
    expect(find.text('1 saved ideas'), findsOneWidget);
    expect(find.text('Saved'), findsOneWidget);
    await tester.tap(find.byType(Switch).first);
    await tester.pumpAndSettle();
    expect(find.text('Build a small habit with room to explore. This card updates when you save it.'), findsNothing);
    await tester.scrollUntilVisible(find.text('You reached the end. Try switching to compact cards.'), 300, scrollable: find.byType(Scrollable).first);
    await tester.pumpAndSettle();
    expect(find.text('You reached the end. Try switching to compact cards.'), findsOneWidget);
  });`,
  'runtime-error': `
  testWidgets('runtime error is thrown on interaction', (tester) async {
    app.main();
    await tester.pumpAndSettle();
    await tester.tap(find.text('Trigger runtime error'));
    expect(tester.takeException().toString(), contains('MOBOUI intentional runtime error'));
  });`,
}

try {
  console.log(`Trusted Flutter smoke workspace: ${work}`)
  flutter(['create', '--empty', '--platforms', 'web', '--project-name', 'moboui_example_smoke', '--no-pub', '.'])
  await writeFile(join(work, 'pubspec.yaml'), `name: moboui_example_smoke\npublish_to: none\nenvironment:\n  sdk: '>=3.4.0 <4.0.0'\ndependencies:\n  flutter:\n    sdk: flutter\ndev_dependencies:\n  flutter_test:\n    sdk: flutter\nflutter:\n  uses-material-design: true\n`)
  await writeFile(join(work, 'analysis_options.yaml'), 'analyzer:\n  errors:\n    unused_import: ignore\n')
  flutter(['pub', 'get'])
  await mkdir(join(work, 'test'), { recursive: true })

  for (const example of getExamples('flutter')) {
    console.log(`Checking Flutter ${example.id}...`)
    await writeFile(join(work, 'lib', 'main.dart'), example.files[example.entry])
    if (example.id === 'compile-error') {
      const output = flutter(['build', 'web', '--release', '--no-pub', '--no-web-resources-cdn'], true)
      if (!/Error:|error:/i.test(output)) throw new Error('Build failed without the expected Dart compiler diagnostic.')
      results.push(`${example.id}: intentional compiler failure reported`)
      console.log(results.at(-1))
      continue
    }
    await writeFile(join(work, 'test', 'example_test.dart'), `import 'package:flutter/material.dart';\nimport 'package:flutter_test/flutter_test.dart';\nimport 'package:moboui_example_smoke/main.dart' as app;\nvoid main() {\n${widgetTests[example.id]}\n}\n`)
    flutter(['test', 'test/example_test.dart'])
    flutter(['build', 'web', '--release', '--no-pub', '--no-web-resources-cdn'])
    results.push(`${example.id}: widget interactions passed; release web compilation passed`)
    console.log(results.at(-1))
  }
  console.log(results.join('\n'))
} finally {
  if (process.argv.includes('--keep')) {
    console.log(`Retained trusted smoke workspace: ${work}`)
  } else {
    const target = resolve(work)
    if (dirname(target) !== resolve(tmpdir()) || !basename(target).startsWith('moboui-trusted-examples-')) {
      throw new Error('Refusing cleanup outside the temporary trusted-example workspace.')
    }
    await rm(target, { recursive: true, force: true })
  }
}
