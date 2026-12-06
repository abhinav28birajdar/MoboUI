'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { AndroidRuntime } = require('../AndroidRuntime');
const { createService } = require('../index');

const owner = { id: 'owner', expiresAt: Date.now() + 900000 };
const apk = Buffer.alloc(32);
apk.writeUInt32LE(0x04034b50);
const screenshot = Buffer.alloc(24);
Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(screenshot);
screenshot.writeUInt32BE(720, 16);
screenshot.writeUInt32BE(1280, 20);

function fixture() {
  const calls = [];
  const command = async (args, options) => {
    calls.push({ args, options });
    if (args.includes('sys.boot_completed')) return Buffer.from('1\n');
    if (args.includes('screencap')) return screenshot;
    if (args.includes('badging')) return Buffer.from("package: name='app.moboui.counter'\nsdkVersion:'24'\n");
    if (args.includes('install') || args.includes('uninstall')) return Buffer.from('Success\n');
    if (args.includes('resolve-activity')) return Buffer.from('app.moboui.counter/.MainActivity\n');
    if (args.includes('-W')) return Buffer.from('Status: ok\n');
    if (args[0] === 'start' && args[1] === '-ai') return apk;
    return Buffer.alloc(0);
  };
  return { calls, android: new AndroidRuntime({ image: 'runtime:local', buildImage: 'gradle:local', command }) };
}

test('native session protects its device and runs APK, frame, input and offline build operations', async () => {
  const { android, calls } = fixture();
  const created = android.create(owner);
  const session = android.get(created.id, owner, created.token);
  await session.pending;
  assert.equal(android.snapshot(session).state, 'READY');
  assert.throws(() => android.get(created.id, { id: 'other' }, created.token), { status: 404 });
  assert.throws(() => android.get(created.id, owner, 'wrong'), { status: 404 });
  assert.throws(() => android.create(owner), { status: 429 });
  assert.throws(() => android.install(session, Buffer.from('invalid')), { status: 400 });
  assert.equal(await android.frame(session), screenshot);
  await android.input(session, { kind: 'tap', x: 0.5, y: 1 });
  assert.deepEqual(calls.at(-1).args.slice(-4), ['input', 'tap', '360', '1279']);
  await assert.rejects(android.input(session, { kind: 'key', key: 'unknown' }), { status: 400 });
  android.install(session, apk);
  await session.pending;
  assert.equal(android.snapshot(session).state, 'RUNNING');
  assert.equal(android.snapshot(session).package.name, 'app.moboui.counter');
  android.build(session, { 'settings.gradle.kts': 'include(":app")' });
  await session.pending;
  assert.equal(android.snapshot(session).artifact, true);
  const build = calls.find(({ args }) => args[0] === 'create' && args.includes('gradle:local'));
  assert.equal(build.args[build.args.indexOf('--network') + 1], 'none');
  assert.ok(build.args.includes('--read-only'));
  assert.ok(!build.args.includes('--device'));
  const device = calls.find(({ args }) => args[0] === 'create' && args.includes('runtime:local'));
  assert.equal(device.args[device.args.indexOf('--device') + 1], '/dev/kvm');
  assert.ok(!device.args.includes('--privileged'));
  await android.stop(session);
  assert.equal(android.session, undefined);
  assert.deepEqual(calls.at(-1).args, ['rm', '-fv', session.name]);
});

test('native HTTP routes require owner and device credentials and accept a binary APK', async () => {
  const { android } = fixture();
  const service = createService({ android, runner: { health: async () => ({}) } });
  await new Promise(resolve => service.server.listen(0, '127.0.0.1', resolve));
  try {
    const root = `http://127.0.0.1:${service.server.address().port}/v1`;
    const issued = await (await fetch(root + '/auth', { method: 'POST' })).json();
    const authorization = { Authorization: 'Bearer ' + issued.token };
    const created = await fetch(root + '/android/sessions', { method: 'POST', headers: authorization });
    assert.equal(created.status, 201);
    const session = await created.json();
    const endpoint = root + '/android/sessions/' + session.id;
    assert.equal((await fetch(endpoint)).status, 401);
    assert.equal((await fetch(endpoint, { headers: authorization })).status, 404);
    const headers = { ...authorization, 'X-Android-Session': session.token };
    const frame = await fetch(endpoint + '/emulator/screenshot', { headers });
    assert.equal(frame.headers.get('Content-Type'), 'image/png');
    assert.deepEqual(Buffer.from(await frame.arrayBuffer()), screenshot);
    const install = await fetch(endpoint + '/apk/install', {
      method: 'POST', headers: { ...headers, 'Content-Type': 'application/vnd.android.package-archive' }, body: apk,
    });
    assert.equal(install.status, 202);
    const status = await (await fetch(endpoint, { headers })).json();
    assert.equal(status.package.name, 'app.moboui.counter');
    assert.ok(!('token' in status));
    assert.equal((await fetch(endpoint, { method: 'DELETE', headers })).status, 204);
    assert.equal((await fetch(endpoint, { headers })).status, 404);
  } finally {
    await service.close();
  }
});
