'use strict';
const express = require('express');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const { Server } = require('socket.io');
const { ContainerManager } = require('./ContainerManager');
const { SessionManager } = require('./SessionManager');
const { LiveRuntimeManager } = require('./LiveRuntimeManager');
const { AuthStore, RateLimiter, HttpError, equalSecret, validateFiles } = require('./security');
const { AndroidRuntime, MAX_APK } = require('./AndroidRuntime');

function createService(options = {}) {
  const parentOrigin = options.parentOrigin || process.env.WEBSITE_ORIGIN || 'http://localhost:3000';
  const previewOrigin = options.previewOrigin || process.env.PREVIEW_ORIGIN || 'http://localhost:4001';
  if (new URL(parentOrigin).origin === new URL(previewOrigin).origin) throw new Error('Preview and website origins must differ.');
  const gate = options.accessToken ?? process.env.PLAYGROUND_ACCESS_TOKEN;
  if (process.env.NODE_ENV === 'production' && !gate) throw new Error('Set PLAYGROUND_ACCESS_TOKEN before exposing the build service.');
  const androidImage = options.androidImage ?? process.env.ANDROID_RUNTIME_IMAGE;
  if (androidImage && (!gate || gate.length < 32)) throw new Error('Native Android requires a PLAYGROUND_ACCESS_TOKEN of at least 32 characters.');
  const android = options.android || new AndroidRuntime({
    image: androidImage, buildImage: process.env.ANDROID_BUILD_IMAGE, kvmGroup: process.env.ANDROID_KVM_GROUP,
  });
  const runner = options.runner || new ContainerManager();
  const outputRoot = path.resolve(options.outputRoot || process.env.OUTPUT_ROOT || path.join(__dirname, '.artifacts'));
  const live = runner.docker ? new LiveRuntimeManager(runner) : undefined;
  const sessions = new SessionManager({ runner, live, outputRoot, parentOrigin, previewOrigin, ...options.limits });
  const auth = new AuthStore(); const limiter = new RateLimiter();
  const app = express(); const preview = express();
  app.disable('x-powered-by'); preview.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.headers.origin && req.headers.origin !== parentOrigin) return res.status(403).json({ error: 'Origin is not allowed.' });
    res.set('Access-Control-Allow-Origin', parentOrigin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Android-Session');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    try { limiter.consume('ip:' + req.ip, 240); next(); } catch (error) { next(error); }
  });
  app.use(express.json({ limit: '600kb' }));
  const route = fn => (req, res, next) => Promise.resolve().then(() => fn(req, res)).catch(next);
  app.get('/health', route(async (_req, res) => res.json({ status: 'ok', workers: await runner.health(), native: android.status() })));
  app.post('/v1/auth', route(async (req, res) => {
    limiter.consume('auth:' + req.ip, 12);
    if (gate && !equalSecret(req.body?.accessToken, gate)) throw new HttpError(401, 'Invalid service access token.');
    res.json(auth.issue(req.ip));
  }));
  app.use('/v1', (req, _res, next) => {
    try { req.owner = auth.authenticate(req.headers.authorization?.replace(/^Bearer /, '')); next(); } catch (error) { next(error); }
  });
  app.get('/v1/android/devices', route(async (_req, res) => res.json(android.status())));
  app.post('/v1/android/sessions', route(async (req, res) => {
    limiter.consume('android-create:' + req.ip, 5);
    res.status(201).json(android.create(req.owner));
  }));
  app.param('androidId', (req, _res, next, id) => {
    try { req.android = android.get(id, req.owner, req.get('X-Android-Session')); next(); }
    catch (error) { next(error); }
  });
  const nativeSession = '/v1/android/sessions/:androidId';
  app.get(nativeSession, route(async (req, res) => res.json(android.snapshot(req.android))));
  app.delete(nativeSession, route(async (req, res) => { await android.stop(req.android); res.sendStatus(204); }));
  app.get(nativeSession + '/emulator/screenshot', route(async (req, res) => {
    limiter.consume('android-frame:' + req.android.id, 180);
    res.set('X-Content-Type-Options', 'nosniff').type('png').send(await android.frame(req.android));
  }));
  app.post(nativeSession + '/emulator/input', route(async (req, res) => {
    await android.input(req.android, req.body);
    res.sendStatus(204);
  }));
  app.post(nativeSession + '/emulator/rotate', route(async (req, res) => {
    await android.rotate(req.android);
    res.sendStatus(204);
  }));
  const androidUpload = (operation, quota) => (req, res, next) => {
    try {
      android.requireReady(req.android);
      if (req.android.upload) throw new HttpError(409, 'Another upload is already in progress.');
      limiter.consume('android-' + operation + ':' + req.android.id, quota);
      req.android.upload = true;
      res.once('close', () => { req.android.upload = false; });
      next();
    } catch (error) { next(error); }
  };
  app.post(nativeSession + '/apk/install', androidUpload('install', 6),
    express.raw({ type: 'application/vnd.android.package-archive', limit: MAX_APK, inflate: false }), route(async (req, res) => {
    android.install(req.android, req.body);
    res.status(202).json(android.snapshot(req.android));
  }));
  app.post(nativeSession + '/runtime/build', androidUpload('build', 8),
    express.raw({ type: 'application/zip', limit: '16mb', inflate: false }), route(async (req, res) => {
    android.build(req.android, Buffer.isBuffer(req.body) ? req.body : req.body?.files);
    res.status(202).json(android.snapshot(req.android));
  }));
  app.get(nativeSession + '/runtime/apk', route(async (req, res) => {
    if (!req.android.artifact) throw new HttpError(404, 'No APK has been built for this session.');
    res.set('X-Content-Type-Options', 'nosniff').attachment('moboui-debug.apk').send(req.android.artifact);
  }));
  for (const action of ['restart', 'clear', 'uninstall']) {
    app.post(nativeSession + '/apk/' + action, route(async (req, res) => {
      android.appAction(req.android, action);
      res.status(202).json(android.snapshot(req.android));
    }));
  }
  app.get(nativeSession + '/logs', route(async (req, res) => res.json({ logcat: await android.logcat(req.android) })));
  app.post('/v1/sessions', route(async (req, res) => res.status(201).json(sessions.create(req.owner, req.body || {}))));
  app.get('/v1/sessions/:id', route(async (req, res) => res.json(sessions.snapshot(sessions.get(req.params.id, req.owner)))));
  app.patch('/v1/sessions/:id/files', route(async (req, res) => res.json(sessions.update(req.params.id, req.owner, req.body?.files))));
  for (const action of ['build', 'reload']) app.post('/v1/sessions/:id/' + action, route(async (req, res) => {
    limiter.consume('build:' + req.owner.id, 20);
    res.status(202).json(await sessions.build(req.params.id, req.owner, action === 'reload'));
  }));
  app.post('/v1/sessions/:id/ready', route(async (req, res) => res.json(sessions.ready(req.params.id, req.owner, req.body?.revision))));
  app.post('/v1/sessions/:id/error', route(async (req, res) => res.json(sessions.runtimeError(req.params.id, req.owner, req.body?.revision, req.body?.message))));
  app.post('/v1/sessions/:id/stop', route(async (req, res) => res.json(await sessions.stop(req.params.id, req.owner))));
  app.delete('/v1/sessions/:id', route(async (req, res) => { await sessions.remove(req.params.id, req.owner); res.sendStatus(204); }));
  app.post('/v1/format', route(async (req, res) => {
    limiter.consume('format:' + req.owner.id, 10);
    if (sessions.activeBuilds >= sessions.maxBuilds) throw new HttpError(429, 'Build workers are busy.');
    const files = validateFiles(req.body?.files, 'flutter');
    const id = crypto.randomUUID(); const outputDir = path.join(outputRoot, 'format-' + id);
    sessions.activeBuilds++;
    try {
      await fs.mkdir(outputDir, { recursive: true });
      await runner.build({ id, framework: 'flutter', files, outputDir, mode: 'format', onLog() {} });
      res.json({ files: JSON.parse(await fs.readFile(path.join(outputDir, 'formatted.json'), 'utf8')) });
    } finally { sessions.activeBuilds--; await fs.rm(outputDir, { recursive: true, force: true }); }
  }));
  app.use((_req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
  app.use((error, _req, res, _next) => res.status(error.status || 500).json({ error: error.status && error.status < 500 ? error.message : 'Build service request failed. Check service logs.' }));

  preview.use((_req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors " + parentOrigin,
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' });
    next();
  });
  preview.get('/preview/:id/:revision/:token/*', route(async (req, res) => {
    const session = sessions.sessions.get(req.params.id);
    if (!session?.outputDir || !session.previewToken || session.revision !== Number(req.params.revision) || !equalSecret(req.params.token, session.previewToken)) throw new HttpError(404, 'Preview expired.');
    const file = req.params[0];
    if (!file || file.includes('\\') || file.split('/').some(part => part === '..' || part.startsWith('.'))) throw new HttpError(404, 'Artifact not found.');
    res.sendFile(file, { root: session.outputDir, dotfiles: 'deny' }, error => { if (error && !res.headersSent) res.sendStatus(404); });
  }));
  preview.use('/live/:id/:token', (req, res) => {
    const session = sessions.sessions.get(req.params.id);
    if (!live || !session?.previewToken || !equalSecret(req.params.token, session.previewToken)) return res.sendStatus(404);
    live.proxy(session.id, req, res);
  });
  preview.use((_req, res) => res.sendStatus(404));
  preview.use((error, _req, res, _next) => res.status(error.status || 500).send('Preview unavailable.'));
  const server = http.createServer(app); const previewServer = http.createServer(preview);
  previewServer.on('upgrade', (req, socket, head) => {
    const match = /^\/live\/([^/]+)\/([^/]+)\//.exec(req.url || '');
    const session = match && sessions.sessions.get(match[1]);
    if (!match || !live || !session?.previewToken || !equalSecret(match[2], session.previewToken) || req.headers.origin !== previewOrigin) return socket.destroy();
    live.upgrade(session.id, req, socket, head);
  });
  const io = new Server(server, { cors: { origin: parentOrigin }, maxHttpBufferSize: 600 * 1024 });
  io.use((socket, next) => {
    try {
      if (socket.handshake.headers.origin && socket.handshake.headers.origin !== parentOrigin) throw new Error('Origin is not allowed.');
      socket.data.owner = auth.authenticate(socket.handshake.auth?.token); next();
    } catch { next(new Error('Unauthorized')); }
  });
  io.on('connection', socket => {
    socket.join(socket.data.owner.id);
    socket.on('update_files', (payload, ack) => {
      try {
        auth.authenticate(socket.handshake.auth.token);
        limiter.consume('ws:' + socket.data.owner.id, 60);
        const result = sessions.update(payload?.id, socket.data.owner, payload?.files);
        if (typeof ack === 'function') ack({ session: result });
      } catch (error) { if (typeof ack === 'function') ack({ error: error.message }); }
    });
  });
  sessions.on('change', (owner, snapshot) => io.to(owner).emit('session', snapshot));
  const sweep = setInterval(() => {
    auth.sweep();
    void sessions.sweep().catch(console.error);
    void android.sweep().catch(console.error);
  }, 30000);
  sweep.unref();
  async function close() {
    clearInterval(sweep);
    await Promise.all([sessions.close(), android.stop()]);
    await new Promise(resolve => io.close(resolve));
    await new Promise(resolve => previewServer.close(resolve));
  }
  return { app, preview, server, previewServer, sessions, auth, runner, android, close };
}

if (require.main === module) {
  const service = createService();
  const host = process.env.BIND_HOST || '127.0.0.1';
  void Promise.all([service.runner.cleanupOrphans(), service.android.cleanupOrphans()]).then(() => {
    service.server.listen(Number(process.env.PORT || 4000), host, () => console.log('Playground API listening on port ' + (process.env.PORT || 4000)));
    service.previewServer.listen(Number(process.env.PREVIEW_PORT || 4001), host, () => console.log('Isolated preview listening on port ' + (process.env.PREVIEW_PORT || 4001)));
  }).catch(error => { console.error('Worker startup failed:', error.message); process.exitCode = 1; });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => void service.close().then(() => process.exit(0), error => {
      console.error('Worker shutdown failed:', error.message);
      process.exit(1);
    }));
  }
}
module.exports = { createService };
