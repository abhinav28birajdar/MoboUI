'use strict';

const { execFile } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');
const { HttpError, equalSecret, token } = require('./security');

const PROFILE = Object.freeze({ id: 'android-compact', name: 'Android compact phone', api: 35, width: 720, height: 1280, density: 320, abi: 'x86_64' });
const MAX_APK = 64 * 1024 * 1024;
const PNG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const PACKAGE = /^[A-Za-z][\w]*(?:\.[A-Za-z][\w]*)+$/;
const ACTIVITY = /^[A-Za-z][\w.]*(?:\/[.A-Za-z_$][\w.$]*)$/;
const KEYS = Object.freeze({ back: '4', home: '3', recents: '187', volumeUp: '24', volumeDown: '25', power: '26', enter: '66', backspace: '67' });

function docker(args, { input, timeout = 15000, maxBuffer = 8 * 1024 * 1024, onStderr } = {}) {
  return new Promise((resolve, reject) => {
    const child = execFile('docker', args, { encoding: 'buffer', timeout, maxBuffer, windowsHide: true }, (error, stdout, stderr) => {
      if (error) {
        const detail = Buffer.concat([stderr, stdout]).toString().replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
        return reject(new Error(detail.slice(0, 1000) || (error.killed ? 'Android host command timed out.' : 'Android host command failed.')));
      }
      resolve(stdout);
    });
    if (onStderr) child.stderr.on('data', onStderr);
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

class AndroidRuntime {
  constructor({ image, buildImage, kvmGroup = '0', command = docker, idleMs = 120000, maxMs = 1800000 } = {}) {
    const validImage = value => !value || /^[a-zA-Z0-9][a-zA-Z0-9./:@_-]{0,254}$/.test(value);
    if (!validImage(image) || !validImage(buildImage) || !/^\d+$/.test(kvmGroup)) {
      throw new Error('Set a valid Android image reference and numeric KVM group.');
    }
    this.image = image;
    this.buildImage = buildImage;
    this.kvmGroup = kvmGroup;
    this.command = command;
    this.idleMs = idleMs;
    this.maxMs = maxMs;
  }

  status() {
    return { available: Boolean(this.image), builds: Boolean(this.buildImage), devices: this.image ? [PROFILE] : [], maxApkBytes: MAX_APK, transport: 'adb-png' };
  }

  async cleanupOrphans() {
    if (!this.image) return;
    const output = await this.command(['ps', '-aq', '--filter', 'label=moboui.native=1']);
    const ids = output.toString().trim().split(/\s+/).filter(id => /^[a-f0-9]{12,64}$/.test(id));
    if (ids.length) await this.command(['rm', '-fv', ...ids]);
  }

  create(owner) {
    if (!this.image) throw new HttpError(404, 'The native Android host is disabled.');
    if (this.session) throw new HttpError(429, 'The Android device is occupied. Try again after the current session ends.');
    const id = randomUUID();
    const secret = token();
    const now = Date.now();
    const session = {
      id, secret, owner: owner.id, name: 'moboui-native-' + id, state: 'PROVISIONING',
      now, lastActivity: now, expiresAt: Math.min(now + this.maxMs, owner.expiresAt),
      orientation: 0, logs: [],
    };
    this.session = session;
    session.pending = this.boot(session).catch(error => this.fail(session, error));
    return { ...this.snapshot(session), token: secret };
  }

  snapshot(session) {
    return {
      id: session.id, state: session.state, device: PROFILE, expiresAt: session.expiresAt,
      bootMs: session.bootMs, package: session.package, logs: session.logs,
      builds: Boolean(this.buildImage), artifact: Boolean(session.artifact), buildMs: session.buildMs,
    };
  }

  get(id, owner, secret) {
    const session = this.session;
    if (!session || session.id !== id || session.owner !== owner.id ||
      typeof secret !== 'string' || secret.length > 128 || !equalSecret(secret, session.secret) ||
      session.state === 'STOPPING' || session.expiresAt <= Date.now() || Date.now() - session.lastActivity >= this.idleMs) {
      throw new HttpError(404, 'Android session expired or was not found.');
    }
    session.lastActivity = Date.now();
    return session;
  }

  log(session, message) {
    session.logs = [...session.logs.slice(-39), message];
  }

  fail(session, error) {
    if (session.state === 'STOPPING') return;
    session.state = 'ERROR';
    this.log(session, error.message);
  }

  async boot(session) {
    this.log(session, 'Creating an isolated Android virtual device.');
    try {
      await this.command(['create', '--name', session.name, '--label', 'moboui.native=1',
        '--pull', 'never', '--network', 'none', '--device', '/dev/kvm', '--cap-drop', 'ALL',
        '--security-opt', 'no-new-privileges', '--read-only', '--init', '--log-driver', 'none',
        '--user', '1000:1000', '--group-add', this.kvmGroup,
        '--memory', '6g', '--memory-swap', '6g', '--cpus', '4', '--pids-limit', '256', '--shm-size', '256m',
        '--tmpfs', '/tmp:rw,nosuid,nodev,size=256m,uid=1000,gid=1000',
        '--tmpfs', '/home/android:rw,nosuid,nodev,size=4g,uid=1000,gid=1000',
        this.image], { timeout: 30000 });
    } catch (error) {
      await this.destroyDevice(session);
      throw error;
    }
    if (session.state === 'STOPPING') return;
    session.state = 'BOOTING';
    await this.command(['start', session.name], { timeout: 30000 });
    this.log(session, 'Waiting for Android to finish booting.');
    const deadline = Date.now() + 180000;
    while (Date.now() < deadline && session.state === 'BOOTING') {
      const booted = await this.adb(session, ['shell', 'getprop', 'sys.boot_completed'], { timeout: 2500 }).catch(() => '');
      if (session.state !== 'BOOTING') return;
      if (booted.toString().trim() === '1') {
        await this.adb(session, ['shell', 'wm', 'size', `${PROFILE.width}x${PROFILE.height}`]);
        await this.adb(session, ['shell', 'wm', 'density', String(PROFILE.density)]);
        await this.adb(session, ['shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0']);
        if (session.state !== 'BOOTING') return;
        session.bootMs = Date.now() - session.now;
        session.state = 'READY';
        this.log(session, `Android booted in ${(session.bootMs / 1000).toFixed(1)}s.`);
        return;
      }
      await delay(1200);
    }
    if (session.state === 'BOOTING') throw new Error('Android boot timed out. Verify KVM access, emulator image, and host memory.');
  }

  exec(session, args, options) {
    return this.command(['exec', ...(options?.input ? ['-i'] : []), session.name, ...args], options);
  }

  adb(session, args, options) {
    return this.exec(session, ['adb', '-s', 'emulator-5554', ...args], options);
  }

  requireReady(session) {
    if (session.state !== 'READY' && session.state !== 'RUNNING') throw new HttpError(409, 'The Android device is busy or unavailable.');
  }

  requireDisplay(session) {
    if (session.state !== 'BUILDING') this.requireReady(session);
  }

  async frame(session) {
    this.requireDisplay(session);
    if (session.framePending) return session.framePending;
    if (session.frame && Date.now() - session.frame.time < 300) return session.frame.data;
    session.framePending = this.adb(session, ['exec-out', 'screencap', '-p'], { timeout: 5000 })
      .then(data => {
        if (data.length < 24 || !data.subarray(0, 8).equals(PNG)) throw new Error('Android did not return a valid screenshot.');
        session.frame = { data, time: Date.now(), width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
        return data;
      }).finally(() => { session.framePending = undefined; });
    return session.framePending;
  }

  async input(session, body) {
    this.requireReady(session);
    if (session.inputPending) throw new HttpError(409, 'The previous Android input is still running.');
    let args;
    if (body?.kind === 'key' && Object.hasOwn(KEYS, body.key)) args = ['input', 'keyevent', KEYS[body.key]];
    if (body?.kind === 'text' && typeof body.text === 'string' && /^[A-Za-z0-9 .,_-]{1,80}$/.test(body.text)) {
      args = ['input', 'text', body.text.replace(/ /g, '%s')];
    }
    if (session.frame && ['tap', 'swipe', 'hold'].includes(body?.kind)) {
      const { width, height } = session.frame;
      const validPoint = (x, y) => [x, y].every(n => typeof n === 'number' && n >= 0 && n <= 1);
      const point = (x, y) => [Math.round(x * (width - 1)), Math.round(y * (height - 1))].map(String);
      if (validPoint(body.x, body.y)) {
        const start = point(body.x, body.y);
        if (body.kind === 'tap') args = ['input', 'tap', ...start];
        if (body.kind === 'hold') args = ['input', 'swipe', ...start, ...start, '650'];
        if (body.kind === 'swipe' && validPoint(body.endX, body.endY)) args = ['input', 'swipe', ...start, ...point(body.endX, body.endY), '300'];
      }
    }
    if (!args) throw new HttpError(400, 'Invalid Android input.');
    session.inputPending = this.adb(session, ['shell', ...args], { timeout: 5000 });
    try { await session.inputPending; } finally { session.inputPending = undefined; }
  }

  async rotate(session) {
    this.requireReady(session);
    if (session.rotating || session.inputPending) throw new HttpError(409, 'Wait for the current Android input.');
    const next = session.orientation === 0 ? 1 : 0;
    session.rotating = true;
    try {
      await this.adb(session, ['shell', 'settings', 'put', 'system', 'user_rotation', String(next)]);
      session.orientation = next;
      session.frame = undefined;
    } finally { session.rotating = false; }
  }

  install(session, data) {
    this.requireReady(session);
    if (!Buffer.isBuffer(data) || data.length < 22 || data.length > MAX_APK || data.readUInt32LE(0) !== 0x04034b50) {
      throw new HttpError(400, 'Upload a single valid APK under 64 MiB.');
    }
    session.state = 'INSTALLING';
    session.pending = this.installApk(session, data).catch(error => {
      if (session.state === 'STOPPING') return;
      session.state = session.package?.running ? 'RUNNING' : 'READY';
      this.log(session, error.message);
    });
  }

  build(session, files) {
    this.requireReady(session);
    if (!this.buildImage) throw new HttpError(409, 'The operator has not configured an Android Gradle worker.');
    const input = Buffer.isBuffer(files) ? files : Buffer.from(JSON.stringify(files ?? null));
    if (input.length === 0 || input.length > 16 * 1024 * 1024) throw new HttpError(413, 'Android project exceeds the 16 MiB input limit.');
    session.state = 'BUILDING';
    const name = session.name + '-build';
    const started = Date.now();
    this.log(session, 'Starting offline Gradle :app:assembleDebug.');
    session.pending = (async () => {
      try {
        // Create first so cancellation cannot race an implicit Docker pull.
        await this.command(['create', '--name', name, '--label', 'moboui.native=1', '--pull', 'never',
          '--network', 'none', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
          '--read-only', '--init', '--log-driver', 'none', '--user', '1000:1000',
          '--memory', '5g', '--memory-swap', '5g', '--cpus', '3', '--pids-limit', '192',
          '--tmpfs', '/scratch:rw,nosuid,nodev,size=3g,uid=1000,gid=1000',
          '--tmpfs', '/tmp:rw,nosuid,nodev,size=256m,uid=1000,gid=1000',
          '--tmpfs', '/home/gradle/.gradle:rw,nosuid,nodev,size=64m,uid=1000,gid=1000',
          '-i', this.buildImage, Buffer.isBuffer(files) ? 'zip' : 'json'], { timeout: 30000 });
        if (session.state === 'STOPPING') return;
        session.buildName = name;
        const apk = await this.command(['start', '-ai', name], {
          input, timeout: 300000, maxBuffer: MAX_APK,
          onStderr: chunk => {
            const text = chunk.toString().replace(/[^\S\n]+/g, ' ').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '');
            if (text.trim()) this.log(session, text.trim().slice(-2000));
          },
        });
        if (session.state === 'STOPPING') return;
        if (apk.length < 22 || apk.readUInt32LE(0) !== 0x04034b50) throw new Error('Gradle did not produce a valid APK artifact.');
        session.artifact = apk;
        session.buildMs = Date.now() - started;
        this.log(session, `Gradle produced an APK in ${(session.buildMs / 1000).toFixed(1)}s.`);
        session.state = 'INSTALLING';
        await this.installApk(session, apk);
      } catch (error) {
        if (session.state !== 'STOPPING') this.log(session, error.message);
      } finally {
        await this.destroyDevice({ name });
        session.buildName = undefined;
        if (session.state !== 'STOPPING') session.state = session.package?.running ? 'RUNNING' : 'READY';
      }
    })().catch(error => this.fail(session, error));
  }

  async installApk(session, data) {
    const upload = '/tmp/moboui-upload.apk';
    try {
      await this.exec(session, ['sh', '-c', 'cat > /tmp/moboui-upload.apk'], { input: data, timeout: 30000 });
      const badging = (await this.exec(session, ['aapt', 'dump', 'badging', upload], { maxBuffer: 1024 * 1024 })).toString();
      const name = /^package: name='([^']+)'/m.exec(badging)?.[1];
      const minimum = /^sdkVersion:'(\d+)'/m.exec(badging)?.[1];
      const abi = /^native-code: (.*)$/m.exec(badging)?.[1];
      if (!name || !PACKAGE.test(name) || /^package: [^\n]*\bsplit=/m.test(badging)) throw new Error('A standalone APK with a valid package name is required.');
      if (minimum && Number(minimum) > PROFILE.api) throw new Error(`This APK requires Android API ${minimum}. This device runs API ${PROFILE.api}.`);
      if (abi && !/'(?:x86_64|x86)'/.test(abi)) throw new Error('This APK has no compatible x86 Android native libraries.');
      this.log(session, `Installing ${name}${minimum ? ` (minimum API ${minimum})` : ''}.`);
      const result = (await this.adb(session, ['install', '-r', upload], { timeout: 60000 })).toString();
      if (!/^Success\s*$/m.test(result)) throw new Error('Android Package Manager did not confirm installation.');
      session.package = { name, minimumApi: minimum ? Number(minimum) : null, abi: abi?.match(/[\w-]+/g) || [] };
      const component = (await this.adb(session, ['shell', 'cmd', 'package', 'resolve-activity', '--brief',
        '-a', 'android.intent.action.MAIN', '-c', 'android.intent.category.LAUNCHER', name])).toString().trim().split(/\r?\n/).pop();
      if (component && ACTIVITY.test(component) && component.startsWith(name + '/')) {
        session.package.activity = component;
        await this.launch(session);
        session.package.running = true;
        this.log(session, `Launched ${name}.`);
      } else {
        this.log(session, 'APK installed. Android did not find a launcher activity.');
      }
    } finally {
      await this.exec(session, ['rm', '-f', upload]).catch(() => {});
      if (session.state !== 'STOPPING' && session.state !== 'BUILDING') session.state = session.package?.running ? 'RUNNING' : 'READY';
    }
  }

  async launch(session) {
    const activity = session.package.activity;
    // Android's shell interprets dollar signs in nested activity class names.
    const result = (await this.adb(session, ['shell', 'am', 'start', '-W', '-n', `'${activity}'`])).toString();
    if (!/^Status: ok\s*$/m.test(result)) throw new Error('Android Activity Manager did not confirm launch.');
  }

  appAction(session, action) {
    this.requireReady(session);
    if (!session.package) throw new HttpError(409, 'Install an APK first.');
    if (action === 'restart' && !session.package.activity) throw new HttpError(409, 'The APK has no launcher activity.');
    session.state = 'INSTALLING';
    session.pending = (async () => {
      const name = session.package.name;
      if (action === 'restart') {
        await this.adb(session, ['shell', 'am', 'force-stop', name]);
        session.package.running = false;
        await this.launch(session);
        session.package.running = true;
      } else {
        const args = action === 'clear' ? ['shell', 'pm', 'clear', name] : ['uninstall', name];
        const result = (await this.adb(session, args)).toString();
        if (!/^Success\s*$/m.test(result)) throw new Error('Android Package Manager did not confirm the operation.');
        if (action === 'uninstall') session.package = undefined;
        else session.package.running = false;
      }
      this.log(session, `${action === 'clear' ? 'Cleared data for' : action === 'uninstall' ? 'Uninstalled' : 'Restarted'} ${name}.`);
    })().catch(error => this.log(session, error.message)).finally(() => {
      if (session.state !== 'STOPPING') session.state = session.package?.running ? 'RUNNING' : 'READY';
    });
  }

  async logcat(session) {
    this.requireReady(session);
    if (!session.package) return '';
    const output = (await this.adb(session, ['shell', 'pidof', session.package.name]).catch(() => '')).toString().trim();
    const pid = /^\d+(?: \d+)*$/.test(output) ? output.split(' ')[0] : null;
    if (!pid) return '';
    return (await this.adb(session, ['logcat', '-d', '-t', '150', '--pid=' + pid], { maxBuffer: 512 * 1024 })).toString();
  }

  async destroyDevice(session) {
    try {
      await this.command(['rm', '-fv', session.name], { timeout: 30000 });
    } catch (error) {
      if (!error.message.includes('No such container')) throw error;
    }
  }

  async stop(session = this.session) {
    if (!session) return;
    if (session.stopping) return session.stopping;
    session.state = 'STOPPING';
    session.stopping = (async () => {
      if (session.buildName) await this.destroyDevice({ name: session.buildName });
      await session.pending;
      if (session.buildName) await this.destroyDevice({ name: session.buildName });
      await this.destroyDevice(session);
      if (this.session === session) this.session = undefined;
    })().finally(() => { session.stopping = undefined; });
    return session.stopping;
  }

  async sweep() {
    const session = this.session;
    if (session && (session.state === 'STOPPING' || session.expiresAt <= Date.now() ||
      Date.now() - session.lastActivity >= this.idleMs)) await this.stop(session);
  }
}

module.exports = { AndroidRuntime, MAX_APK };
