'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createService } = require('../index');
const { validateFiles } = require('../security');
const { containerOptions } = require('../ContainerManager');

test('rejects unsafe paths, uncontrolled configuration, large files and missing entries', () => {
  for (const name of ['../App.tsx', '/App.tsx', 'node_modules/x.ts', 'package.json', 'a/../../x.ts']) {
    assert.throws(() => validateFiles({ 'App.tsx': 'code', [name]: 'code' }, 'react-native'));
  }
  assert.throws(() => validateFiles({ 'App.tsx': 'a'.repeat(129 * 1024) }, 'react-native'));
  assert.throws(() => validateFiles({ 'lib/other.dart': 'code' }, 'flutter'));
});

test('workers have bounded resources, no network, no elevated privileges', () => {
  const config = containerOptions('flutter', { flutter: 'flutter', reactNative: 'rn' });
  assert.equal(config.User, '1000:1000');
  assert.equal(config.HostConfig.NetworkMode, 'none');
  assert.equal(config.HostConfig.ReadonlyRootfs, true);
  assert.deepEqual(config.HostConfig.CapDrop, ['ALL']);
  assert.equal(config.HostConfig.Privileged, undefined);
  assert.ok(config.HostConfig.Memory > 0 && config.HostConfig.PidsLimit > 0);
});

test('HTTP lifecycle enforces authorization, quotas, runtime acknowledgement and artifact expiry', async t => {
  const outputRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'moboui-api-test-'));
  const runner = { health: async () => ({ docker: true }), build: async ({ files, outputDir }) => {
    if (files['App.tsx'] === 'invalid') throw new Error('Intentional compiler diagnostic');
    await fs.writeFile(path.join(outputDir, 'index.html'), '<p>compiled test artifact</p>');
  } };
  const service = createService({ runner, outputRoot, accessToken: 'test-gate', limits: { maxPerOwner: 1 } });
  await new Promise(resolve => service.server.listen(0, '127.0.0.1', resolve));
  await new Promise(resolve => service.previewServer.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await service.close(); await fs.rm(outputRoot, { recursive: true, force: true }); });
  const base = 'http://127.0.0.1:' + service.server.address().port;
  const previews = 'http://127.0.0.1:' + service.previewServer.address().port;
  const request = (url, method = 'GET', body, token) => fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  assert.equal((await request('/v1/sessions')).status, 401);
  assert.equal((await request('/v1/auth', 'POST', { accessToken: 'wrong' })).status, 401);
  assert.equal((await fetch(base + '/health', { headers: { Origin: 'https://evil.test' } })).status, 403);
  const owner = await (await request('/v1/auth', 'POST', { accessToken: 'test-gate' })).json();
  const other = await (await request('/v1/auth', 'POST', { accessToken: 'test-gate' })).json();
  const input = { framework: 'react-native', files: { 'App.tsx': 'valid' } };
  const created = await request('/v1/sessions', 'POST', input, owner.token);
  assert.equal(created.status, 201);
  const session = await created.json(); const url = '/v1/sessions/' + session.id;
  assert.equal((await request(url, 'GET', undefined, other.token)).status, 404);
  assert.equal((await request('/v1/sessions', 'POST', input, owner.token)).status, 429);
  assert.equal((await request(url + '/build', 'POST', {}, owner.token)).status, 202);
  await service.sessions.sessions.get(session.id).pending;
  let snapshot = await (await request(url, 'GET', undefined, owner.token)).json();
  assert.equal(snapshot.status, 'starting');
  const artifact = new URL(snapshot.url).pathname;
  assert.equal((await fetch(previews + artifact)).status, 200);
  assert.equal((await fetch(base + artifact)).status, 404);
  assert.equal((await request(url + '/ready', 'POST', { revision: 0 }, owner.token)).status, 409);
  snapshot = await (await request(url + '/ready', 'POST', { revision: 1 }, owner.token)).json();
  assert.equal(snapshot.status, 'running');
  snapshot = await (await request(url + '/error', 'POST', { revision: 1, message: 'Runtime exception' }, owner.token)).json();
  assert.equal(snapshot.status, 'failed');
  assert.equal(snapshot.error, 'Runtime exception');
  assert.equal((await request(url + '/error', 'POST', { revision: 0, message: 'Stale exception' }, owner.token)).status, 409);
  await request(url + '/files', 'PATCH', { files: { 'App.tsx': 'invalid' } }, owner.token);
  await request(url + '/build', 'POST', {}, owner.token);
  await service.sessions.sessions.get(session.id).pending;
  snapshot = await (await request(url, 'GET', undefined, owner.token)).json();
  assert.equal(snapshot.status, 'failed'); assert.match(snapshot.error, /compiler diagnostic/);
  assert.equal((await fetch(previews + artifact)).status, 404);
  assert.equal((await request(url, 'DELETE', undefined, owner.token)).status, 204);
  assert.equal(service.sessions.sessions.size, 0);
});
