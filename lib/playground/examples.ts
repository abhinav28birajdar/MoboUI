import type { PlaygroundFramework, ProjectFiles } from './types'

export interface PlaygroundExample {
  id: string
  name: string
  description: string
  files: ProjectFiles
  entry: string
}

const nativeCounter = String.raw`import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function App() {
  const [count, setCount] = useState(0);
  const changeCount = (amount: number) => {
    setCount(value => value + amount);
    console.info('Counter changed by', amount);
  };

  return (
    <View style={styles.page}>
      <Text style={styles.eyebrow}>MOBOUI PLAYGROUND</Text>
      <Text style={styles.heading}>Make something move.</Text>
      <Text style={styles.description}>Edit this code, then try the buttons.</Text>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.count}>Count: {count}</Text>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Decrement" onPress={() => changeCount(-1)} style={styles.secondary}>
            <Text style={styles.secondaryText}>Decrement</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Increment" onPress={() => changeCount(1)} style={styles.primary}>
            <Text style={styles.primaryText}>Increment</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Reset count" onPress={() => setCount(0)} style={styles.reset}>
          <Text style={styles.description}>Reset count</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'center', backgroundColor: '#fafafa', padding: 24 },
  eyebrow: { color: '#a21caf', letterSpacing: 2, fontSize: 12, fontWeight: '700', marginBottom: 16 },
  heading: { color: '#18181b', fontSize: 30, fontWeight: '700', marginBottom: 12 },
  description: { color: '#71717a', fontSize: 15, lineHeight: 23 },
  card: { backgroundColor: '#ffffff', borderRadius: 24, borderWidth: 1, borderColor: '#e4e4e7', padding: 20, marginTop: 28 },
  count: { color: '#18181b', textAlign: 'center', fontSize: 34, fontWeight: '700', marginVertical: 24 },
  actions: { flexDirection: 'row', gap: 12 },
  primary: { flex: 1, minHeight: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: '#c026d3', borderRadius: 12 },
  primaryText: { color: '#ffffff', fontWeight: '600', fontSize: 14 },
  secondary: { flex: 1, minHeight: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f4f4f5', borderRadius: 12 },
  secondaryText: { color: '#3f3f46', fontWeight: '600', fontSize: 14 },
  reset: { alignItems: 'center', minHeight: 44, justifyContent: 'center', marginTop: 12 },
});
`

const nativeLogin = String.raw`import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  function submit() {
    setSuccess(false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMessage('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setMessage('Use at least 8 characters for your password.');
      return;
    }
    setSuccess(true);
    setMessage('Form validated. This demo does not sign you in.');
    console.info('Login form validation passed. No credentials were sent.');
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>WELCOME BACK</Text>
      <Text style={styles.heading}>Your next idea starts here.</Text>
      <Text style={styles.note}>A local form demo. No account or network request.</Text>
      <View style={styles.form}>
        <Text style={styles.label}>Email address</Text>
        <TextInput accessibilityLabel="Email address" placeholder="you@example.com" placeholderTextColor="#a1a1aa" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={styles.input} />
        <Text style={styles.label}>Password</Text>
        <TextInput accessibilityLabel="Password" placeholder="At least 8 characters" placeholderTextColor="#a1a1aa" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} onSubmitEditing={submit} />
        {message ? <Text accessibilityRole="alert" style={[styles.message, { color: success ? '#047857' : '#b91c1c' }]}>{message}</Text> : null}
        <Pressable accessibilityRole="button" onPress={submit} style={styles.button}><Text style={styles.buttonText}>Validate form</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', backgroundColor: '#fafafa', padding: 24 },
  eyebrow: { color: '#a21caf', letterSpacing: 2, fontSize: 12, fontWeight: '700', marginBottom: 16 },
  heading: { color: '#18181b', fontSize: 30, fontWeight: '700', marginBottom: 16 },
  note: { color: '#71717a', fontSize: 14, lineHeight: 22 },
  form: { marginTop: 28 },
  label: { color: '#3f3f46', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: { backgroundColor: '#ffffff', color: '#18181b', borderColor: '#d4d4d8', borderWidth: 1, borderRadius: 12, padding: 14, minHeight: 50, marginBottom: 20, fontSize: 16 },
  button: { backgroundColor: '#c026d3', borderRadius: 12, minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  message: { fontSize: 14, lineHeight: 21, marginBottom: 16 },
});
`

const nativeShowcase = String.raw`import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, Switch, StyleSheet } from 'react-native';

const ideas = ['Morning focus', 'Design a tiny app', 'A little movement', 'Read something new', 'Make time for music', 'Plan tomorrow'];

export default function App() {
  const [saved, setSaved] = useState<string[]>([]);
  const [compact, setCompact] = useState(false);

  function toggle(title: string) {
    setSaved(current => current.includes(title) ? current.filter(item => item !== title) : [...current, title]);
    console.info('Toggled card:', title);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>THE EVERYDAY COLLECTION</Text>
      <Text style={styles.heading}>Little things. Big ideas.</Text>
      <Text accessibilityLiveRegion="polite" style={styles.subtitle}>{saved.length} saved ideas</Text>
      <View style={styles.settings}>
        <Text style={styles.label}>Compact cards</Text>
        <Switch accessibilityLabel="Compact cards" value={compact} onValueChange={setCompact} trackColor={{ false: '#d4d4d8', true: '#c026d3' }} />
      </View>
      {ideas.map((title, index) => (
        <View key={title} style={[styles.card, { padding: compact ? 16 : 24 }]}>
          <Text style={styles.category}>{index % 2 === 0 ? 'INSPIRATION' : 'DAILY PRACTICE'}</Text>
          <Text style={styles.title}>{title}</Text>
          {!compact && <Text style={styles.description}>Build a small habit with room to explore. This card updates when you save it.</Text>}
          <Pressable accessibilityRole="button" accessibilityLabel={(saved.includes(title) ? 'Unsave ' : 'Save ') + title} onPress={() => toggle(title)} style={[styles.button, saved.includes(title) && styles.selected]}>
            <Text style={[styles.buttonText, saved.includes(title) && styles.selectedText]}>{saved.includes(title) ? 'Saved' : 'Save idea'}</Text>
          </Pressable>
        </View>
      ))}
      <Text style={styles.subtitle}>You reached the end. Try switching to compact cards.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fafafa' },
  content: { padding: 24 },
  eyebrow: { color: '#a21caf', letterSpacing: 1.5, fontSize: 11, fontWeight: '700', marginTop: 16, marginBottom: 16 },
  heading: { color: '#18181b', fontSize: 30, fontWeight: '700' },
  subtitle: { color: '#71717a', fontSize: 14, lineHeight: 22, marginVertical: 12 },
  settings: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, marginBottom: 8 },
  label: { fontSize: 15, color: '#3f3f46' },
  card: { backgroundColor: '#ffffff', borderRadius: 20, borderWidth: 1, borderColor: '#e4e4e7', marginBottom: 16 },
  category: { color: '#71717a', fontSize: 11, letterSpacing: 1.2, fontWeight: '600', marginBottom: 12 },
  title: { fontSize: 21, fontWeight: '700', color: '#18181b', marginBottom: 8 },
  description: { color: '#71717a', fontSize: 14, lineHeight: 22, marginBottom: 12 },
  button: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 10, backgroundColor: '#f4f4f5', marginTop: 8 },
  buttonText: { fontSize: 14, fontWeight: '600', color: '#3f3f46' },
  selected: { backgroundColor: '#fae8ff' },
  selectedText: { color: '#a21caf' },
});
`

const nativeRuntimeError = String.raw`import React from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  return <View style={{ flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fafafa' }}>
    <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 16 }}>Runtime error test</Text>
    <Text style={{ marginBottom: 24 }}>Press the button and check the MoboUI console.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Trigger runtime error" onPress={() => { throw new Error('MOBOUI intentional runtime error'); }} style={{ backgroundColor: '#c026d3', padding: 16, borderRadius: 12 }}>
      <Text style={{ color: '#ffffff', textAlign: 'center' }}>Trigger runtime error</Text>
    </Pressable>
  </View>;
}
`

const flutterCounter = String.raw`import 'package:flutter/material.dart';

void main() => runApp(const CounterApp());

class CounterApp extends StatelessWidget {
  const CounterApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: ThemeData(colorSchemeSeed: const Color(0xffc026d3), useMaterial3: true),
    home: const CounterScreen(),
  );
}

class CounterScreen extends StatefulWidget {
  const CounterScreen({super.key});
  @override
  State<CounterScreen> createState() => _CounterScreenState();
}

class _CounterScreenState extends State<CounterScreen> {
  int count = 0;

  void changeCount(int amount) {
    setState(() => count += amount);
    debugPrint('Counter changed by $amount');
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: const Color(0xfffafafa),
    body: SafeArea(
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            const Text('MOBOUI PLAYGROUND', style: TextStyle(color: Color(0xffa21caf), letterSpacing: 2, fontWeight: FontWeight.w700, fontSize: 12)),
            const SizedBox(height: 16),
            const Text('Make something move.', style: TextStyle(fontSize: 30, fontWeight: FontWeight.w700)),
            const SizedBox(height: 12),
            const Text('Edit this code, then try the buttons.', style: TextStyle(color: Color(0xff71717a), fontSize: 15)),
            const SizedBox(height: 28),
            Card(
              color: Colors.white,
              elevation: 0,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24), side: const BorderSide(color: Color(0xffe4e4e7))),
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(children: [
                  Padding(padding: const EdgeInsets.symmetric(vertical: 24), child: Text('Count: $count', style: const TextStyle(fontSize: 34, fontWeight: FontWeight.w700))),
                  Row(children: [
                    Expanded(child: OutlinedButton(onPressed: () => changeCount(-1), child: const Text('Decrement'))),
                    const SizedBox(width: 12),
                    Expanded(child: FilledButton(onPressed: () => changeCount(1), child: const Text('Increment'))),
                  ]),
                  TextButton(onPressed: () => setState(() => count = 0), child: const Text('Reset count')),
                ]),
              ),
            ),
          ]),
        ),
      ),
    ),
  );
}
`

const flutterLogin = String.raw`import 'package:flutter/material.dart';

void main() => runApp(MaterialApp(
  debugShowCheckedModeBanner: false,
  theme: ThemeData(colorSchemeSeed: const Color(0xffc026d3), useMaterial3: true),
  home: const LoginScreen(),
));

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final formKey = GlobalKey<FormState>();
  bool submitted = false;

  void submit() {
    setState(() => submitted = formKey.currentState!.validate());
    if (submitted) debugPrint('Login form validation passed. No credentials were sent.');
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: const Color(0xfffafafa),
    body: SafeArea(
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(
            key: formKey,
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              const Text('WELCOME BACK', style: TextStyle(color: Color(0xffa21caf), letterSpacing: 2, fontSize: 12, fontWeight: FontWeight.w700)),
              const SizedBox(height: 16),
              const Text('Your next idea starts here.', style: TextStyle(fontSize: 30, fontWeight: FontWeight.w700)),
              const SizedBox(height: 16),
              const Text('A local form demo. No account or network request.', style: TextStyle(color: Color(0xff71717a))),
              const SizedBox(height: 28),
              TextFormField(
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(labelText: 'Email address', hintText: 'you@example.com', border: OutlineInputBorder()),
                validator: (value) => RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch((value ?? '').trim()) ? null : 'Enter a valid email address.',
              ),
              const SizedBox(height: 20),
              TextFormField(
                obscureText: true,
                decoration: const InputDecoration(labelText: 'Password', hintText: 'At least 8 characters', border: OutlineInputBorder()),
                validator: (value) => (value ?? '').length >= 8 ? null : 'Use at least 8 characters.',
                onFieldSubmitted: (_) => submit(),
              ),
              const SizedBox(height: 20),
              if (submitted) const Padding(padding: EdgeInsets.only(bottom: 16), child: Text('Form validated. This demo does not sign you in.', style: TextStyle(color: Color(0xff047857)))),
              FilledButton(onPressed: submit, child: const Padding(padding: EdgeInsets.all(14), child: Text('Validate form'))),
            ]),
          ),
        ),
      ),
    ),
  );
}
`

const flutterShowcase = String.raw`import 'package:flutter/material.dart';

void main() => runApp(MaterialApp(
  debugShowCheckedModeBanner: false,
  theme: ThemeData(colorSchemeSeed: const Color(0xffc026d3), useMaterial3: true),
  home: const ShowcaseScreen(),
));

class ShowcaseScreen extends StatefulWidget {
  const ShowcaseScreen({super.key});
  @override
  State<ShowcaseScreen> createState() => _ShowcaseScreenState();
}

class _ShowcaseScreenState extends State<ShowcaseScreen> {
  final ideas = ['Morning focus', 'Design a tiny app', 'A little movement', 'Read something new', 'Make time for music', 'Plan tomorrow'];
  final saved = <String>{};
  bool compact = false;

  void toggle(String title) {
    setState(() { if (!saved.add(title)) saved.remove(title); });
    debugPrint('Toggled card: $title');
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: const Color(0xfffafafa),
    body: SafeArea(
      child: ListView(padding: const EdgeInsets.all(24), children: [
        const SizedBox(height: 16),
        const Text('THE EVERYDAY COLLECTION', style: TextStyle(color: Color(0xffa21caf), letterSpacing: 1.5, fontSize: 11, fontWeight: FontWeight.w700)),
        const SizedBox(height: 16),
        const Text('Little things. Big ideas.', style: TextStyle(fontSize: 30, fontWeight: FontWeight.w700)),
        const SizedBox(height: 12),
        Text(saved.length.toString() + ' saved ideas', style: const TextStyle(color: Color(0xff71717a))),
        SwitchListTile(contentPadding: EdgeInsets.zero, title: const Text('Compact cards'), value: compact, onChanged: (value) => setState(() => compact = value)),
        for (int index = 0; index < ideas.length; index++)
          Card(
            color: Colors.white,
            elevation: 0,
            margin: const EdgeInsets.only(bottom: 16),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20), side: const BorderSide(color: Color(0xffe4e4e7))),
            child: Padding(
              padding: EdgeInsets.all(compact ? 16 : 24),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(index.isEven ? 'INSPIRATION' : 'DAILY PRACTICE', style: const TextStyle(color: Color(0xff71717a), fontSize: 11, letterSpacing: 1.2)),
                const SizedBox(height: 12),
                Text(ideas[index], style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w700)),
                if (!compact) const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: Text('Build a small habit with room to explore. This card updates when you save it.', style: TextStyle(color: Color(0xff71717a), height: 1.5))),
                const SizedBox(height: 8),
                OutlinedButton(onPressed: () => toggle(ideas[index]), child: Text(saved.contains(ideas[index]) ? 'Saved' : 'Save idea')),
              ]),
            ),
          ),
        const Text('You reached the end. Try switching to compact cards.', style: TextStyle(color: Color(0xff71717a))),
      ]),
    ),
  );
}
`

const flutterRuntimeError = String.raw`import 'package:flutter/material.dart';

void main() => runApp(MaterialApp(
  debugShowCheckedModeBanner: false,
  theme: ThemeData(colorSchemeSeed: const Color(0xffc026d3), useMaterial3: true),
  home: Scaffold(body: Center(child: Padding(
    padding: const EdgeInsets.all(24),
    child: Column(mainAxisSize: MainAxisSize.min, children: [
      const Text('Runtime error test', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700)),
      const SizedBox(height: 16),
      const Text('Press the button and check the MoboUI console.'),
      const SizedBox(height: 24),
      FilledButton(onPressed: () => throw StateError('MOBOUI intentional runtime error'), child: const Text('Trigger runtime error')),
    ]),
  ))),
));
`

const descriptions = {
  counter: 'Increment, decrement, and reset real application state.',
  login: 'Validate email and password inputs locally; no credentials are sent.',
  showcase: 'Scroll through cards, save ideas, and change their density.',
  'compile-error': 'An intentional syntax error to verify compiler diagnostics.',
  'runtime-error': 'Press a button to verify runtime error reporting.',
} as const

export function getExamples(framework: PlaygroundFramework): PlaygroundExample[] {
  const flutter = framework === 'flutter'
  const entry = flutter ? 'lib/main.dart' : 'App.tsx'
  const sources = [
    ['counter', 'Counter', flutter ? flutterCounter : nativeCounter],
    ['login', 'Login form', flutter ? flutterLogin : nativeLogin],
    ['showcase', 'Component showcase', flutter ? flutterShowcase : nativeShowcase],
    ['compile-error', 'Compiler error test', flutter ? "import 'package:flutter/material.dart';\nvoid main() { runApp(const MaterialApp(home: Text('Missing closing bracket')); }\n" : "import React from 'react';\nimport { Text } from 'react-native';\nexport default function App() { return <Text>Missing closing tag; }\n"],
    ['runtime-error', 'Runtime error test', flutter ? flutterRuntimeError : nativeRuntimeError],
  ] as const

  return sources.map(([id, name, source]) => ({ id, name, description: descriptions[id], entry, files: { [entry]: source } }))
}
