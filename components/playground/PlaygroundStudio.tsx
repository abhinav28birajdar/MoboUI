'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Code2,
  Copy,
  Download,
  ExternalLink,
  FilePlus,
  Play,
  RotateCcw,
  Save,
  Share2,
  Square,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { components } from '@/data/components';
import { useLocalData } from '@/lib/local-data';
import { getExamples } from '@/lib/playground/examples';
import { createPreviewAdapter } from '@/lib/playground/adapters';
import type {
  PlaygroundFramework,
  PreviewAdapter,
  PreviewSnapshot,
  ProjectFiles,
} from '@/lib/playground/types';
import {
  downloadBlob,
  downloadProject,
  isDraft,
  isSafeProjectPath,
  readDraft,
  saveDraft,
  type PlaygroundDraft,
} from '@/lib/playground/storage';
import { CodeEditor } from './CodeEditor';
import { LiveEmulator } from './LiveEmulator';

const names = { expo: 'Expo Snack', flutter: 'Flutter Web', 'react-native': 'React Native Web' };
const idle: PreviewSnapshot = { status: 'idle', logs: [], revision: 0 };
const control =
  'inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-zinc-100 disabled:opacity-40 dark:hover:bg-zinc-800';

export function PlaygroundStudio({
  initialFramework: framework,
}: {
  initialFramework: PlaygroundFramework;
}) {
  const examples = getExamples(framework),
    first = examples[0];
  const [files, setFiles] = useState<ProjectFiles>(first.files),
    [activeFile, setActiveFile] = useState(first.entry),
    [exampleId, setExampleId] = useState(first.id);
  const [adapter, setAdapter] = useState<PreviewAdapter | null>(null),
    [snapshot, setSnapshot] = useState(idle),
    [ready, setReady] = useState(false);
  const [live, setLive] = useState(true),
    [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor'),
    [consoleTab, setConsoleTab] = useState<'all' | 'error' | 'system'>('all');
  const [projectName, setProjectName] = useState('My mobile experiment'),
    [fileName, setFileName] = useState(''),
    [dependency, setDependency] = useState(''),
    [offline, setOffline] = useState(false);
  const [apiUrl, setApiUrl] = useState(
      process.env.NEXT_PUBLIC_PLAYGROUND_API_URL || 'http://localhost:4000'
    ),
    [accessToken, setAccessToken] = useState(''),
    [connectionRevision, setConnectionRevision] = useState(0);
  const [draftStatus, setDraftStatus] = useState('Draft ready'),
    [consoleStart, setConsoleStart] = useState(0);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const sent = useRef(''),
    hasRun = useRef(false),
    filesRef = useRef(files);
  filesRef.current = files;
  const busy = ['compiling', 'starting', 'reloading'].includes(snapshot.status);
  const draft = useCallback(
    (): PlaygroundDraft => ({
      framework,
      exampleId,
      activeFile,
      files: filesRef.current,
      updatedAt: Date.now(),
    }),
    [framework, exampleId, activeFile]
  );
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const project = useLocalData.getState().projects.find((p) => p.id === params.get('project'));
    let imported: PlaygroundDraft | null = null;
    try {
      if (params.get('import') === '1') {
        const item: unknown = JSON.parse(
          sessionStorage.getItem('moboui-playground-import') || 'null'
        );
        if (isDraft(item)) imported = item;
      }
      if (window.location.hash.startsWith('#project=')) {
        const encoded = window.location.hash.slice(9);
        if (encoded.length > 150000) throw new Error('Shared project is too large');
        const item: unknown = JSON.parse(decodeURIComponent(encoded));
        if (isDraft(item)) imported = item;
        else toast.error('Shared project failed validation');
      }
    } catch {
      toast.error('Could not load the shared project');
    }
    const component = components.find((c) => c.slug === params.get('component'));
    const selected = examples.find((e) => e.id === params.get('example'));
    const restored = imported || project || (!component && !selected ? readDraft(framework) : null);
    if (restored && restored.framework === framework) {
      setFiles(restored.files);
      setActiveFile(restored.activeFile);
      setExampleId(restored.exampleId);
      if (project) setProjectName(project.name);
    } else if (component) {
      const code =
        framework === 'flutter'
          ? component.code.flutter
          : framework === 'expo'
            ? component.code.expo
            : component.code.reactNative;
      if (code) {
        setFiles({ [first.entry]: code });
        setActiveFile(first.entry);
        setExampleId('component:' + component.slug);
        setProjectName(component.name);
      }
    } else if (selected) {
      setFiles(selected.files);
      setActiveFile(selected.entry);
      setExampleId(selected.id);
    }
    setReady(true);
    const online = () => setOffline(!navigator.onLine);
    online();
    window.addEventListener('online', online);
    window.addEventListener('offline', online);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', online);
    };
    // Initialization intentionally runs once per route; edits must not reset when store data changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [framework]);
  useEffect(() => {
    if (!ready) return;
    const instance = createPreviewAdapter(framework, { apiUrl, accessToken });
    setAdapter(instance);
    hasRun.current = false;
    sent.current = '';
    setSnapshot(idle);
    const unsubscribe = instance.subscribe(setSnapshot);
    void instance.initialize(filesRef.current).catch((error) => toast.error(String(error)));
    return () => {
      unsubscribe();
      void instance.dispose();
    };
    // Credentials apply only when the user presses Connect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [framework, ready, connectionRevision]);
  useEffect(() => {
    if (!ready) return;
    setDraftStatus('Saving…');
    const timer = setTimeout(
      () =>
        setDraftStatus(
          saveDraft(draft())
            ? 'Saved on this device'
            : 'Browser storage full — download your project'
        ),
      800
    );
    return () => clearTimeout(timer);
  }, [files, draft, ready]);
  const run = useCallback(
    async (reload = false) => {
      if (!adapter) return;
      hasRun.current = true;
      sent.current = JSON.stringify(filesRef.current);
      try {
        await adapter.updateFiles(filesRef.current);
        await (reload ? adapter.reload() : adapter.run());
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Preview failed');
      }
    },
    [adapter]
  );
  useEffect(() => {
    if (
      !adapter ||
      !live ||
      !hasRun.current ||
      busy ||
      offline ||
      sent.current === JSON.stringify(files)
    )
      return;
    const timer = setTimeout(() => void run(), 1000);
    return () => clearTimeout(timer);
  }, [files, adapter, live, busy, offline, run]);
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success('Copied');
    } catch {
      toast.error('Clipboard unavailable. Select and copy the code manually.');
    }
  }
  async function format() {
    try {
      if (activeFile.endsWith('.dart')) {
        if (!adapter?.format)
          throw new Error('Dart formatting requires the isolated Flutter worker.');
        const code = await adapter.format(activeFile, files[activeFile]);
        setFiles((v) => ({ ...v, [activeFile]: code }));
        return;
      }
      const [{ format }, ts, estree, babel, postcss] = await Promise.all([
        import('prettier/standalone'),
        import('prettier/plugins/typescript'),
        import('prettier/plugins/estree'),
        import('prettier/plugins/babel'),
        import('prettier/plugins/postcss'),
      ]);
      const code = await format(files[activeFile], {
        parser: activeFile.endsWith('.json') ? 'json' : activeFile.endsWith('.css') ? 'css' : 'typescript',
        plugins: [ts.default, estree.default, babel.default, postcss.default],
        singleQuote: true,
        semi: true,
      });
      setFiles((v) => ({ ...v, [activeFile]: code }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Formatting failed');
    }
  }
  function loadExample(id: string) {
    const next = examples.find((e) => e.id === id);
    if (!next) return;
    setFiles(next.files);
    setActiveFile(next.entry);
    setExampleId(id);
    setProjectName(next.name);
  }
  function newFile() {
    const path = fileName.trim();
    if (!isSafeProjectPath(path) || files[path] !== undefined) {
      toast.error('Use a unique relative file path, such as components/Card.tsx');
      return;
    }
    if (Object.keys(files).length >= 30) {
      toast.error('Projects support up to 30 files');
      return;
    }
    setFiles((v) => ({ ...v, [path]: '' }));
    setActiveFile(path);
    setFileName('');
  }
  function renameFile() {
    const path = fileName.trim();
    if (!isSafeProjectPath(path) || files[path] !== undefined) {
      toast.error('Enter an unused relative path');
      return;
    }
    if (activeFile === first.entry) {
      toast.error('The entry file cannot be renamed');
      return;
    }
    setFiles((v) => {
      const next = { ...v, [path]: v[activeFile] };
      delete next[activeFile];
      return next;
    });
    setActiveFile(path);
    setFileName('');
  }
  function deleteFile() {
    if (activeFile === first.entry) {
      toast.error('The entry file is required');
      return;
    }
    setFiles((v) => {
      const next = { ...v };
      delete next[activeFile];
      return next;
    });
    setActiveFile(first.entry);
  }
  function addDependency() {
    const match = dependency
      .trim()
      .match(/^((?:@[a-z0-9_.-]+\/)?[a-z0-9_.-]+)@([0-9a-zA-Z.*^~<>=| -]+)$/);
    if (!match) {
      toast.error('Use package@version, for example lodash@4.17.21');
      return;
    }
    try {
      const current = JSON.parse(files['package.json'] || '{"dependencies":{}}') as {
        dependencies?: Record<string, string>;
      };
      const next = { ...current, dependencies: { ...current.dependencies, [match[1]]: match[2] } };
      setFiles((v) => ({ ...v, 'package.json': JSON.stringify(next, null, 2) }));
      setDependency('');
    } catch {
      toast.error('Fix package.json before adding a dependency');
    }
  }
  async function external() {
    if (framework === 'flutter') {
      await copy(files['lib/main.dart'] || '');
      window.open('https://dartpad.dev/?embed=false', '_blank', 'noopener,noreferrer');
      toast.info('Paste the copied source into DartPad. DartPad allows a limited package set.');
      return;
    }
    const payload = Object.fromEntries(
      Object.entries(files)
        .filter(([name]) => name !== 'package.json')
        .map(([name, contents]) => [name, { type: 'CODE', contents }])
    );
    const params = new URLSearchParams({
      files: JSON.stringify(payload),
      platform: 'web',
      name: projectName,
    });
    if (files['package.json']) {
      try {
        const pkg = JSON.parse(files['package.json']) as { dependencies?: Record<string, string> };
        params.set(
          'dependencies',
          Object.entries(pkg.dependencies || {})
            .map(([name, version]) => `${name}@${version}`)
            .join(',')
        );
      } catch {
        toast.error('Fix package.json first');
        return;
      }
    }
    const url = `https://snack.expo.dev/?${params}`;
    if (url.length > 60000) {
      toast.error('Project is too large for a URL. Download the ZIP and import it into Snack.');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  function share() {
    const encoded = encodeURIComponent(JSON.stringify(draft()));
    if (encoded.length > 120000) {
      toast.error('Project is too large to share as a URL. Download a ZIP instead.');
      return;
    }
    void copy(`${window.location.origin}/playground/${framework}#project=${encoded}`);
  }
  const logs = snapshot.logs.filter(
    (log) => log.timestamp >= consoleStart && (consoleTab === 'all' || log.type === consoleTab)
  );
  return (
    <div
      className="flex h-[calc(100dvh-4rem)] min-h-[650px] flex-col bg-white dark:bg-zinc-950"
      data-testid="playground-studio"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-3">
          <Link href="/playground" aria-label="Playground hub">
            <Code2 size={20} />
          </Link>
          <label className="sr-only" htmlFor="project-name">
            Project name
          </label>
          <input
            id="project-name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            maxLength={80}
            className="min-w-0 w-36 bg-transparent text-sm font-semibold outline-none sm:w-52"
          />
          <span
            role="status"
            data-testid="preview-status"
            className={`rounded-full border border-border px-3 py-1 text-xs ${snapshot.status === 'failed' ? 'text-red-500' : snapshot.status === 'running' ? 'text-emerald-600' : 'text-zinc-500'}`}
          >
            {snapshot.status}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className={`${control} xl:hidden`} aria-expanded={explorerOpen} onClick={() => setExplorerOpen(value => !value)}>Project files</button>
          <label className="flex items-center gap-2 text-xs text-zinc-500">
            <input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} />
            Live updates
          </label>
          <button
            className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-700 disabled:opacity-40"
            onClick={() => void run()}
            disabled={!adapter || busy || offline}
          >
            <Play size={14} />
            Run
          </button>
          <button
            aria-label="Stop preview"
            className={control}
            onClick={() => {
              hasRun.current = false;
              void adapter?.stop();
            }}
            disabled={!adapter || snapshot.status === 'stopped' || snapshot.status === 'idle'}
          >
            <Square size={14} />
          </button>
          <button
            className={control}
            onClick={() => {
              useLocalData
                .getState()
                .saveProject(draft(), projectName.trim() || 'Untitled project');
              toast.success('Project saved to Dashboard');
            }}
          >
            <Save size={14} />
            Save
          </button>
          <button aria-label="Share project" className={control} onClick={share}>
            <Share2 size={14} />
          </button>
          <button
            aria-label="Download project ZIP"
            className={control}
            onClick={() =>
              void downloadProject(draft()).catch(() => toast.error('Download failed'))
            }
          >
            <Download size={14} />
          </button>
        </div>
      </div>
      {offline && (
        <p
          role="alert"
          className="border-b border-border bg-zinc-100 px-4 py-2 text-sm dark:bg-zinc-900"
        >
          You are offline. Editing and local saves work; online previews will resume when connected.
        </p>
      )}
      <div className="flex border-b border-border md:hidden">
        {(['editor', 'preview'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setMobileTab(tab)}
            aria-pressed={tab === mobileTab}
            className={`flex-1 p-3 text-sm capitalize ${tab === mobileTab ? 'border-b-2 border-fuchsia-600 text-fuchsia-600' : ''}`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_minmax(320px,.9fr)] xl:grid-cols-[220px_minmax(0,1fr)_minmax(360px,.9fr)]">
        <aside
          aria-label="Project explorer"
          className={`${explorerOpen ? 'absolute inset-x-2 top-36 z-30 max-h-[70dvh] rounded-xl border bg-white shadow-xl dark:bg-zinc-950' : 'hidden'} overflow-auto border-r border-border p-4 xl:static xl:block xl:max-h-none xl:rounded-none xl:shadow-none`}
        >
          <button className={`${control} mb-4 xl:hidden`} onClick={() => setExplorerOpen(false)}>Close project files</button>
          <label className="text-xs font-semibold text-zinc-500">FRAMEWORK</label>
          <nav className="mt-3 grid gap-1">
            {(['expo', 'flutter', 'react-native'] as const).map((f) => (
              <Link
                key={f}
                href={`/playground/${f}`}
                aria-current={framework === f ? 'page' : undefined}
                className={`rounded-lg px-3 py-2 text-sm ${framework === f ? 'bg-fuchsia-600/10 text-fuchsia-600' : 'hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}
              >
                {names[f]}
              </Link>
            ))}
          </nav>
          <label
            className="mt-6 block text-xs font-semibold text-zinc-500"
            htmlFor="starter-select"
          >
            STARTER EXAMPLE
          </label>
          <select
            id="starter-select"
            value={exampleId}
            onChange={(e) => loadExample(e.target.value)}
            className="mt-3 w-full rounded-lg border border-border bg-[var(--card)] p-2 text-sm"
          >
            {!examples.some((e) => e.id === exampleId) && (
              <option value={exampleId}>Custom project</option>
            )}
            {examples.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          <p className="mb-3 mt-6 text-xs font-semibold text-zinc-500">FILES</p>
          <div className="space-y-1">
            {Object.keys(files).map((path) => (
              <button
                key={path}
                onClick={() => setActiveFile(path)}
                className={`block w-full truncate rounded-lg p-2 text-left font-mono text-xs ${path === activeFile ? 'bg-zinc-100 dark:bg-zinc-800' : 'text-zinc-500'}`}
                title={path}
              >
                {path}
              </button>
            ))}
          </div>
          <input
            aria-label="New or renamed file path"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="folder/File.tsx"
            className="mt-4 w-full rounded-lg border border-border bg-transparent px-2 py-2 text-xs"
          />
          <div className="mt-2 flex gap-2">
            <button className={control} onClick={newFile}>
              <FilePlus size={13} />
              Add
            </button>
            <button className={control} onClick={renameFile}>
              Rename
            </button>
          </div>
          <p className="mt-2 text-xs leading-5 text-zinc-500">Folders are created from paths.</p>
          {framework === 'expo' && (
            <div className="mt-6">
              <label className="text-xs font-semibold text-zinc-500" htmlFor="dependency">
                DEPENDENCIES
              </label>
              <input
                id="dependency"
                placeholder="package@version"
                value={dependency}
                onChange={(e) => setDependency(e.target.value)}
                className="mt-3 w-full rounded-lg border border-border bg-transparent p-2 text-xs"
              />
              <button onClick={addDependency} className={`${control} mt-2`}>
                Add package
              </button>
            </div>
          )}
          {framework !== 'expo' && (
            <details className="mt-6 text-xs">
              <summary className="cursor-pointer font-semibold">Worker connection</summary>
              <label className="mt-3 block">
                API URL
                <input
                  aria-label="Worker API URL"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="mt-2 w-full rounded border border-border bg-transparent p-2"
                />
              </label>
              <label className="mt-3 block">
                Access token
                <input
                  type="password"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  autoComplete="off"
                  className="mt-2 w-full rounded border border-border bg-transparent p-2"
                />
              </label>
              <button
                className={`${control} mt-3`}
                onClick={() => {
                  try {
                    const url = new URL(apiUrl);
                    if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
                    setConnectionRevision((v) => v + 1);
                    toast.success('Worker connection updated');
                  } catch {
                    toast.error('Enter an HTTP or HTTPS URL');
                  }
                }}
              >
                Connect
              </button>
              <p className="mt-3 leading-5 text-zinc-500">
                Token stays in memory. See MOBILE_PLAYGROUND_SETUP.md.
              </p>
            </details>
          )}
        </aside>
        <section
          className={`${mobileTab === 'editor' ? 'flex' : 'hidden'} min-h-0 min-w-0 flex-col border-r border-border md:flex`}
          aria-label="Code editor panel"
        >
          <div className="flex flex-wrap gap-2 border-b border-border p-2 xl:hidden">
            <select
              aria-label="Framework"
              value={framework}
              onChange={(e) => {
                window.location.href = `/playground/${e.target.value}`;
              }}
              className="max-w-full rounded border border-border bg-[var(--card)] p-2 text-sm"
            >
              {Object.entries(names).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Starter example"
              value={exampleId}
              onChange={(e) => loadExample(e.target.value)}
              className="max-w-full rounded border border-border bg-[var(--card)] p-2 text-sm"
            >
              {!examples.some((e) => e.id === exampleId) && (
                <option value={exampleId}>Custom project</option>
              )}
              {examples.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex min-h-11 items-center gap-1 overflow-x-auto border-b border-border px-2">
            {Object.keys(files).map((path) => (
              <button
                key={path}
                onClick={() => setActiveFile(path)}
                className={`shrink-0 border-b-2 px-3 py-3 font-mono text-xs ${path === activeFile ? 'border-fuchsia-600' : 'border-transparent text-zinc-500'}`}
              >
                {path}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap justify-between gap-2 border-b border-border p-2">
            <div className="flex gap-1">
              <button className={control} onClick={() => void format()}>
                Format
              </button>
              <button
                aria-label="Copy current file"
                className={control}
                onClick={() => void copy(files[activeFile])}
              >
                <Copy size={13} />
              </button>
              <button
                aria-label="Download current file"
                className={control}
                onClick={() =>
                  downloadBlob(
                    new Blob([files[activeFile]], { type: 'text/plain' }),
                    activeFile.split('/').pop() || 'source.txt'
                  )
                }
              >
                <Download size={13} />
              </button>
              <button
                aria-label="Delete current file"
                disabled={activeFile === first.entry}
                className={control}
                onClick={deleteFile}
              >
                <Trash2 size={13} />
              </button>
            </div>
            <div className="flex gap-1">
              <button
                className={control}
                onClick={() => {
                  loadExample(examples.some((e) => e.id === exampleId) ? exampleId : 'counter');
                }}
              >
                <RotateCcw size={13} />
                Reset
              </button>
              <button className={control} onClick={() => void external()}>
                <ExternalLink size={13} />
                {framework === 'flutter' ? 'DartPad' : 'Snack'}
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-1">
            {ready && (
              <CodeEditor
                path={`${framework}/${activeFile}`}
                value={files[activeFile] || ''}
                onChange={(value) => setFiles((current) => ({ ...current, [activeFile]: value }))}
              />
            )}
          </div>
          <div className="border-t border-border px-3 py-2 text-xs text-zinc-500">
            {draftStatus} · {framework === 'expo' ? 'Hosted runtime' : 'Isolated build worker'} ·{' '}
            {Object.keys(files).length} files
          </div>
        </section>
        <section
          aria-label="Application preview"
          className={`${mobileTab === 'preview' ? 'block' : 'hidden'} min-h-0 min-w-0 md:block`}
        >
          <LiveEmulator adapter={adapter} snapshot={snapshot} onReload={() => void run(true)} />
        </section>
      </div>
      <section
        aria-label="Runtime console"
        className="h-40 shrink-0 overflow-hidden border-t border-border"
      >
        <div className="flex items-center justify-between border-b border-border px-3">
          <div className="flex">
            {(['all', 'system', 'error'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setConsoleTab(type)}
                className={`border-b-2 px-3 py-2 text-xs ${consoleTab === type ? 'border-fuchsia-600 text-fuchsia-600' : 'border-transparent text-zinc-500'}`}
              >
                {type === 'all' ? 'Console' : type === 'system' ? 'Build output' : 'Errors'}
              </button>
            ))}
          </div>
          <button onClick={() => setConsoleStart(Date.now())} className="p-2 text-xs text-zinc-500">
            Clear display
          </button>
        </div>
        <div
          className="h-28 overflow-auto px-4 py-2 font-mono text-xs"
          role="log"
          aria-live="polite"
        >
          {logs.length ? (
            logs.map((log, i) => (
              <p
                key={`${log.timestamp}-${i}`}
                className={`whitespace-pre-wrap break-words py-1 ${log.type === 'error' ? 'text-red-500' : log.type === 'warn' ? 'text-orange-600' : 'text-zinc-500'}`}
              >
                <span className="mr-3 opacity-60">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                {log.message}
              </p>
            ))
          ) : (
            <p className="py-2 text-zinc-500">
              {snapshot.status === 'idle'
                ? 'Choose an example and press Run. Build output and runtime messages appear here.'
                : 'No messages in this view.'}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
