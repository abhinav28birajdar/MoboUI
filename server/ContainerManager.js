'use strict';

const Docker = require('dockerode');
const tar = require('tar-stream');
const fs = require('node:fs/promises');
const path = require('node:path');
const { PassThrough } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { LIMITS } = require('./security');
const crypto = require('node:crypto');

function containerOptions(framework, images) {
  return {
    Image: framework === 'flutter' ? images.flutter : images.reactNative,
    User: '1000:1000', WorkingDir: '/work', NetworkDisabled: true,
    Labels: { 'moboui.worker': 'true' },
    Env: ['HOME=/work/home', 'CI=true', 'PUB_CACHE=/opt/pub-cache', 'FLUTTER_SUPPRESS_ANALYTICS=true', 'DART_SUPPRESS_ANALYTICS=true'],
    HostConfig: {
      ReadonlyRootfs: true, NetworkMode: 'none', CapDrop: ['ALL'], SecurityOpt: ['no-new-privileges:true'],
      NanoCpus: 2 * 1000000000, Memory: framework === 'flutter' ? 3 * 1024 ** 3 : 768 * 1024 ** 2,
      MemorySwap: framework === 'flutter' ? 3 * 1024 ** 3 : 768 * 1024 ** 2, PidsLimit: 128,
      Tmpfs: { '/input': 'rw,nosuid,nodev,noexec,size=2097152,uid=1000,gid=1000', '/work': 'rw,nosuid,nodev,size=1073741824,uid=1000,gid=1000', '/tmp': 'rw,nosuid,nodev,noexec,size=134217728,uid=1000,gid=1000' },
      LogConfig: { Type: 'json-file', Config: { 'max-size': '1m', 'max-file': '1' } },
    },
  };
}

async function archiveInput(value) {
  const pack = tar.pack(); const chunks = [];
  const complete = new Promise((resolve, reject) => { pack.on('data', data => chunks.push(data)); pack.on('end', () => resolve(Buffer.concat(chunks))); pack.on('error', reject); });
  pack.entry({ name: 'project.json', mode: 0o444 }, JSON.stringify(value)); pack.finalize(); return complete;
}

async function writeInput(container, value, framework) {
  // Fixed trusted writer; source is data in bounded arguments, never shell code.
  // Docker putArchive rejects read-only roots, including their writable tmpfs.
  const chunks = Buffer.from(JSON.stringify(value)).toString('base64').match(/.{1,16000}/g) || [];
  const Cmd = framework === 'flutter'
    ? ['python3', '-c', "import sys,base64,os;open('/input/next.json','wb').write(base64.b64decode(''.join(sys.argv[1:])));os.replace('/input/next.json','/input/project.json')", ...chunks]
    : ['node', '-e', "const fs=require('fs');fs.writeFileSync('/input/next.json',Buffer.from(process.argv.slice(1).join(''),'base64'));fs.renameSync('/input/next.json','/input/project.json')", ...chunks];
  const operation = await container.exec({ Cmd, User: '1000:1000', AttachStdout: true, AttachStderr: true });
  const stream = await operation.start({});
  await new Promise((resolve, reject) => { stream.on('data', () => {}); stream.on('end', resolve); stream.on('error', reject); });
  const result = await operation.inspect();
  if (result.ExitCode !== 0) throw new Error('Could not deliver source to the isolated worker.');
}

async function extractOutput(stream, destination) {
  const extract = tar.extract(); let bytes = 0; let entries = 0;
  extract.on('entry', (header, data, next) => {
    const relative = header.name.replace(/^output\/?/, '');
    if (header.type === 'directory') { data.resume(); data.on('end', next); return; }
    if (header.type !== 'file' || !relative || relative.includes('\\') || path.posix.normalize(relative) !== relative || relative.startsWith('/') || relative.split('/').includes('..') || ++entries > 1000 || (bytes += header.size) > LIMITS.outputBytes) { extract.destroy(new Error('Worker output exceeded artifact limits or contained an unsafe entry.')); data.resume(); return; }
    const target = path.resolve(destination, relative);
    if (!target.startsWith(`${path.resolve(destination)}${path.sep}`)) { extract.destroy(new Error('Unsafe worker artifact path.')); data.resume(); return; }
    const chunks = [];
    data.on('data', chunk => chunks.push(chunk));
    data.on('end', () => { fs.mkdir(path.dirname(target), { recursive: true }).then(() => fs.writeFile(target, Buffer.concat(chunks))).then(() => next(), error => extract.destroy(error)); });
    data.on('error', error => extract.destroy(error));
  });
  await pipeline(stream, extract);
}

class ContainerManager {
  constructor({ docker, images = { flutter: process.env.FLUTTER_WORKER_IMAGE || 'moboui-flutter-worker:local', reactNative: process.env.RN_WORKER_IMAGE || 'moboui-rn-worker:local' }, timeoutMs = 300000 } = {}) {
    this.docker = docker || new Docker({ socketPath: process.env.DOCKER_SOCKET || (process.platform === 'win32' ? '//./pipe/docker_engine' : '/var/run/docker.sock') }); this.images = images; this.timeoutMs = timeoutMs; this.active = new Map();
  }
  async health() {
    try { const info = await this.docker.info(); const [flutter, reactNative] = await Promise.all([this.docker.getImage(this.images.flutter).inspect().then(() => true, () => false), this.docker.getImage(this.images.reactNative).inspect().then(() => true, () => false)]); return { docker: true, platform: info.OSType, flutter, reactNative }; }
    catch { return { docker: false, flutter: false, reactNative: false, message: 'Docker Engine is unavailable. Start Docker with Linux containers, then build the worker images.' }; }
  }
  async build({ id, framework, files, outputDir, signal, onLog, mode = 'build' }) {
    if (signal?.aborted) throw new Error('Build cancelled.');
    let container; let timer; let aborted = false; let timedOut = false;
    const abort = () => { aborted = true; if (container) void container.kill().catch(() => {}); };
    signal?.addEventListener('abort', abort, { once: true });
    try {
      container = await this.docker.createContainer(containerOptions(framework, this.images)); this.active.set(id, container);
      if (signal?.aborted) throw new Error('Build cancelled.');
      const attached = await container.attach({ stream: true, stdout: true, stderr: true });
      const stdout = new PassThrough(); const stderr = new PassThrough(); let logBytes = 0;
      const completionMarker = 'MOBOUI_COMPLETE_' + crypto.randomBytes(24).toString('hex');
      let markerBuffer = ''; let completed;
      const completion = new Promise(resolve => { completed = resolve; });
      stdout.on('data', chunk => {
        markerBuffer = (markerBuffer + chunk.toString()).slice(-4096);
        if (markerBuffer.includes('\n' + completionMarker + '\n')) completed({ StatusCode: 0, artifactReady: true });
      });
      const log = type => chunk => { if (logBytes > 256 * 1024) return; logBytes += chunk.length; onLog(type, chunk.toString('utf8')); };
      stdout.on('data', log('info')); stderr.on('data', log('error')); attached.on('error', () => {});
      this.docker.modem.demuxStream(attached, stdout, stderr);
      timer = setTimeout(() => { timedOut = true; abort(); }, mode === 'format' ? 15000 : this.timeoutMs);
      await container.start();
      await writeInput(container, { files, framework, mode, completionMarker }, framework);
      if (aborted) await container.kill().catch(() => {});
      const result = await Promise.race([completion, container.wait()]);
      if (timedOut) throw new Error(`Build exceeded its ${this.timeoutMs / 1000}s time limit.`);
      if (aborted) throw new Error('Build cancelled.');
      if (result.StatusCode !== 0) throw new Error(`Compiler exited with code ${result.StatusCode}. See build output above. Native packages are not available in the web worker.`);
      if (!result.artifactReady) throw new Error('Worker exited without publishing its build artifacts.');
      await extractOutput(await container.getArchive({ path: '/work/output' }), outputDir);
    } catch (error) {
      if (error.statusCode === 404 && !container) throw new Error('Worker image is missing. Run docker compose -f docker-compose.playground.yml --profile workers build.');
      if (/ENOENT|ECONNREFUSED|connect/i.test(error.message)) throw new Error('Docker Engine is unavailable. Start Docker with Linux containers and build the worker images.');
      throw error;
    } finally {
      clearTimeout(timer); signal?.removeEventListener('abort', abort); this.active.delete(id);
      if (container) await container.remove({ force: true, v: true }).catch(() => {});
    }
  }
  async cleanupOrphans() {
    const containers = await this.docker.listContainers({ all: true, filters: JSON.stringify({ label: ['moboui.worker=true'] }) }).catch(() => []);
    await Promise.all(containers.map(container => this.docker.getContainer(container.Id).remove({ force: true, v: true }).catch(() => {})));
    const networks = await this.docker.listNetworks({ filters: JSON.stringify({ label: ['moboui.live=true'] }) }).catch(() => []);
    for (const entry of networks) {
      const network = this.docker.getNetwork(entry.Id);
      if (process.env.RUNNING_IN_DOCKER === '1') await network.disconnect({ Container: process.env.HOSTNAME, Force: true }).catch(() => {});
      await network.remove().catch(() => {});
    }
  }
}

module.exports = { ContainerManager, containerOptions, archiveInput, writeInput, extractOutput };
