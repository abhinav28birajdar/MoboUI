'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { HttpError, LIMITS, token, validateFiles } = require('./security');
const { runtimeBridge } = require('./runtime-bridge');

class SessionManager extends EventEmitter {
  constructor({ runner, live, outputRoot, previewOrigin = 'http://localhost:4001', parentOrigin = 'http://localhost:3000', ttlMs = 20 * 60000, maxSessions = 20, maxPerOwner = 3, maxPerIp = 6, maxBuilds = 2 }) {
    super(); this.runner = runner; this.outputRoot = path.resolve(outputRoot); this.previewOrigin = previewOrigin.replace(/\/$/, ''); this.parentOrigin = parentOrigin;
    this.ttlMs = ttlMs; this.maxSessions = maxSessions; this.maxPerOwner = maxPerOwner; this.maxPerIp = maxPerIp; this.maxBuilds = maxBuilds; this.activeBuilds = 0; this.sessions = new Map();
    this.live = live;
  }
  snapshot(session) { const { id, framework, status, url, logs, error, revision } = session; return { id, framework, status, url, logs: logs.slice(), error, revision }; }
  notify(session) { this.emit('change', session.ownerId, this.snapshot(session)); }
  log(session, type, message) { session.logs.push({ type, message: String(message).slice(0, 8000), timestamp: Date.now() }); if (session.logs.length > LIMITS.logs) session.logs.splice(0, session.logs.length - LIMITS.logs); this.notify(session); }
  get(id, owner) { const session = this.sessions.get(id); if (!session || session.ownerId !== owner.id) throw new HttpError(404, 'Preview session not found.'); session.touchedAt = Date.now(); return session; }
  create(owner, { framework, files }) {
    if (!['flutter', 'react-native', 'expo'].includes(framework)) throw new HttpError(400, 'Unsupported framework.');
    const all = [...this.sessions.values()];
    if (all.length >= this.maxSessions || all.filter(s => s.ownerId === owner.id).length >= this.maxPerOwner || all.filter(s => s.ip === owner.ip).length >= this.maxPerIp) throw new HttpError(429, 'Preview session quota reached. Stop an existing session first.');
    const session = { id: crypto.randomUUID(), ownerId: owner.id, ip: owner.ip, framework, files: validateFiles(files, framework), revision: 0, generation: 0, status: 'idle', logs: [], touchedAt: Date.now() };
    this.sessions.set(session.id, session); this.log(session, 'system', 'Session created. Source code will compile in a restricted worker.'); return this.snapshot(session);
  }
  update(id, owner, files) {
    const session = this.get(id, owner); session.files = validateFiles(files, session.framework); session.generation += 1;
    this.log(session, 'info', 'Project files updated.'); return this.snapshot(session);
  }
  async build(id, owner, restart = false) {
    const session = this.get(id, owner);
    if (session.pending) throw new HttpError(409, 'A build is already in progress. Wait for it to finish.');
    if (this.activeBuilds >= this.maxBuilds) throw new HttpError(429, 'Build workers are busy. Please retry shortly.');
    if (session.framework === 'react-native' && this.live) {
      if (!this.live.active.has(id) && this.live.active.size >= 3) throw new HttpError(429, 'All live workers are in use. Stop another live preview first.');
      session.revision++; session.error = undefined; session.status = restart ? 'reloading' : 'compiling';
      session.controller = new AbortController();
      this.activeBuilds++;
      const controller = session.controller;
      session.pending = this.runLive(session, restart, controller).finally(() => { this.activeBuilds--; session.pending = undefined; session.controller = undefined; });
      this.notify(session); return this.snapshot(session);
    }
    session.revision += 1; session.error = undefined; session.url = undefined; session.previewToken = undefined; session.status = 'compiling';
    const revision = session.revision; const generation = session.generation; const files = { ...session.files }; const controller = new AbortController(); session.controller = controller;
    const outputDir = path.join(this.outputRoot, session.id, String(revision));
    this.activeBuilds += 1; this.log(session, 'system', `Compiling ${session.framework}, revision ${revision}.`);
    // Record the promise before doing asynchronous work; caller receives accepted state immediately.
    session.pending = this.runBuild(session, { files, outputDir, revision, generation, controller }).finally(() => { this.activeBuilds -= 1; session.pending = undefined; if (session.controller === controller) session.controller = undefined; });
    return this.snapshot(session);
  }
  async runLive(session, restart, controller) {
    try {
      if (restart) { await this.live.stop(session.id); session.previewToken = undefined; session.url = undefined; }
      const files = { ...session.files };
      if (this.live.active.has(session.id)) await this.live.update(session.id, files, session.revision);
      else {
        session.previewToken = token();
        const base = `/live/${session.id}/${session.previewToken}/`;
        await this.live.start({ id: session.id, files, revision: session.revision, base, parentOrigin: this.parentOrigin, previewOrigin: this.previewOrigin, onLog: (type, message) => this.log(session, type, message) });
        session.url = this.previewOrigin + base;
      }
      if (controller.signal.aborted || !this.sessions.has(session.id)) { await this.live.stop(session.id); return; }
      session.status = 'starting'; this.log(session, 'system', `Source revision ${session.revision} sent to Vite. Waiting for the application.`);
    } catch (error) { session.status = 'failed'; session.error = error.message; this.log(session, 'error', error.message); }
    this.notify(session);
  }
  async runBuild(session, { files, outputDir, revision, generation, controller }) {
    try {
      await fs.mkdir(outputDir, { recursive: true });
      await this.runner.build({ id: session.id, framework: session.framework, files, outputDir, signal: controller.signal, onLog: (type, message) => this.log(session, type, message) });
      if (controller.signal.aborted || !this.sessions.has(session.id)) return;
      if (session.generation !== generation) { session.status = 'idle'; this.log(session, 'info', 'Source changed during the build. This result was discarded; run the latest revision.'); await fs.rm(outputDir, { recursive: true, force: true }); return; }
      await fs.writeFile(path.join(outputDir, 'moboui-bridge.js'), runtimeBridge(session.id, revision, this.parentOrigin));
      session.previewToken = token(); session.status = 'starting';
      session.url = `${this.previewOrigin}/preview/${session.id}/${revision}/${session.previewToken}/index.html`;
      session.outputDir = outputDir;
      this.log(session, 'system', 'Compilation succeeded. Waiting for the application runtime to mount.');
      // Keep just the active output so repeated edits cannot consume unbounded disk.
      for (const folder of await fs.readdir(path.dirname(outputDir))) if (folder !== String(revision) && /^\d+$/.test(folder)) await fs.rm(path.join(path.dirname(outputDir), folder), { recursive: true, force: true });
    } catch (error) {
      if (controller.signal.aborted || !this.sessions.has(session.id)) return;
      session.status = 'failed'; session.error = error.message || 'Compilation failed.'; this.log(session, 'error', session.error);
      await fs.rm(outputDir, { recursive: true, force: true }).catch(() => {});
    }
    this.notify(session);
  }
  ready(id, owner, revision) { const session = this.get(id, owner); if (session.revision !== revision || !session.url || !['starting', 'running'].includes(session.status)) throw new HttpError(409, 'Stale runtime confirmation.'); if (session.status !== 'running') { session.status = 'running'; this.log(session, 'system', 'Application runtime confirmed that the app mounted.'); } return this.snapshot(session); }
  runtimeError(id, owner, revision, message) { const session = this.get(id, owner); if (session.revision !== revision) throw new HttpError(409, 'Stale runtime error.'); session.status = 'failed'; session.error = String(message).slice(0, 8000); this.log(session, 'error', session.error); return this.snapshot(session); }
  async stop(id, owner) { const session = this.get(id, owner); session.controller?.abort(); if (session.pending) await session.pending; await this.live?.stop(id); session.status = 'stopped'; session.url = undefined; session.previewToken = undefined; session.generation += 1; await fs.rm(path.join(this.outputRoot, session.id), { recursive: true, force: true }); this.log(session, 'system', 'Preview stopped and build artifacts removed.'); return this.snapshot(session); }
  async remove(id, owner) { const session = this.get(id, owner); await this.stop(id, owner); this.sessions.delete(session.id); }
  async sweep(now = Date.now()) { for (const session of this.sessions.values()) if (session.touchedAt + this.ttlMs < now) await this.remove(session.id, { id: session.ownerId }); }
  async close() { await Promise.all([...this.sessions.values()].map(s => this.remove(s.id, { id: s.ownerId }))); }
}

module.exports = { SessionManager };
