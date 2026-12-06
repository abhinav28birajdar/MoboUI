'use strict';

const crypto = require('node:crypto');
const path = require('node:path');

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const LIMITS = Object.freeze({ files: 30, fileBytes: 128 * 1024, projectBytes: 512 * 1024, outputBytes: 64 * 1024 * 1024, logs: 300 });

function validateFiles(files, framework) {
  if (!files || typeof files !== 'object' || Array.isArray(files)) throw new HttpError(400, 'files must be a map of relative paths to source strings.');
  const entries = Object.entries(files);
  if (!entries.length || entries.length > LIMITS.files) throw new HttpError(400, `Provide 1–${LIMITS.files} files.`);
  let bytes = 0;
  const result = Object.create(null);
  for (const [name, content] of entries) {
    if (name.split('/').some(part => part.startsWith('__moboui'))) throw new HttpError(400, 'Reserved runtime file path.');
    if (name.length > 180 || !/^[a-zA-Z0-9_][a-zA-Z0-9_./-]*$/.test(name) || name.includes('..') || name.includes('//') || path.posix.normalize(name) !== name || name.split('/').some(part => ['node_modules', 'build', 'web', '.dart_tool'].includes(part))) throw new HttpError(400, `Unsafe or reserved file path: ${name}`);
    const valid = framework === 'flutter' ? /^lib\/.+\.dart$/.test(name) : /\.(tsx?|jsx?|json|css)$/.test(name);
    if (!valid || /(^|\/)(package\.json|tsconfig\.json|.*\.config\.[^/]+)$/.test(name)) throw new HttpError(400, `Unsupported source file: ${name}. Build configuration and dependencies are controlled by the worker.`);
    if (typeof content !== 'string' || Buffer.byteLength(content) > LIMITS.fileBytes) throw new HttpError(413, `File exceeds ${LIMITS.fileBytes} bytes: ${name}`);
    bytes += Buffer.byteLength(content);
    result[name] = content;
  }
  if (bytes > LIMITS.projectBytes) throw new HttpError(413, 'Project is larger than 512 KiB.');
  const entriesAllowed = framework === 'flutter' ? ['lib/main.dart'] : ['App.tsx', 'App.ts', 'App.jsx', 'App.js'];
  if (!entriesAllowed.some(entry => Object.hasOwn(result, entry))) throw new HttpError(400, `Missing entry file ${entriesAllowed.join(' or ')}.`);
  return result;
}

function token() { return crypto.randomBytes(32).toString('base64url'); }
function digest(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function equalSecret(a, b) { const x = digest(String(a || '')); const y = digest(String(b || '')); return crypto.timingSafeEqual(Buffer.from(x), Buffer.from(y)); }

class AuthStore {
  constructor({ ttlMs = 6 * 60 * 60 * 1000, maxOwners = 500 } = {}) { this.owners = new Map(); this.ttlMs = ttlMs; this.maxOwners = maxOwners; }
  issue(ip) {
    this.sweep();
    if (this.owners.size >= this.maxOwners) throw new HttpError(503, 'Playground is at capacity. Please try later.');
    const secret = token();
    const owner = { id: crypto.randomUUID(), ip, expiresAt: Date.now() + this.ttlMs };
    this.owners.set(digest(secret), owner);
    return { token: secret, expiresAt: owner.expiresAt };
  }
  authenticate(secret) {
    if (typeof secret !== 'string' || secret.length > 256) throw new HttpError(401, 'A valid owner token is required.');
    const owner = this.owners.get(digest(secret));
    if (!owner || owner.expiresAt <= Date.now()) throw new HttpError(401, 'Session authorization expired. Run again to reconnect.');
    return owner;
  }
  sweep() { for (const [key, owner] of this.owners) if (owner.expiresAt <= Date.now()) this.owners.delete(key); }
}

class RateLimiter {
  constructor() { this.entries = new Map(); }
  consume(key, limit, windowMs = 60000) {
    const now = Date.now();
    let entry = this.entries.get(key);
    if (!entry || entry.until <= now) { entry = { count: 0, until: now + windowMs }; this.entries.set(key, entry); }
    if (++entry.count > limit) throw new HttpError(429, 'Rate limit reached. Wait a minute before retrying.');
    if (this.entries.size > 5000) for (const [id, value] of this.entries) if (value.until <= now) this.entries.delete(id);
  }
}

module.exports = { HttpError, LIMITS, validateFiles, token, equalSecret, AuthStore, RateLimiter };
