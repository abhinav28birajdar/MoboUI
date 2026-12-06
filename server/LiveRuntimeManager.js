'use strict';
const http = require('node:http');
const { containerOptions, writeInput } = require('./ContainerManager');

class LiveRuntimeManager {
  constructor(runner) { this.runner = runner; this.active = new Map(); }
  async start({ id, files, revision, base, parentOrigin, previewOrigin, onLog }) {
    const docker = this.runner.docker;
    const network = await docker.createNetwork({ Name: 'moboui-live-' + id, Internal: true, Labels: { 'moboui.live': 'true' } });
    let container; let relay;
    try {
      const options = containerOptions('react-native', this.runner.images);
      options.Entrypoint = ['node', '/opt/worker/vite.mjs'];
      options.NetworkDisabled = false;
      options.HostConfig.NetworkMode = network.id;
      // Only the local API can reach the worker; the container has no outbound network.
      options.Labels['moboui.live'] = 'true';
      options.HostConfig.Tmpfs['/input'] = 'rw,nosuid,nodev,noexec,size=2097152,uid=1000,gid=1000';
      const input = { sessionId: id, files, revision, base, parentOrigin, previewOrigin };
      container = await docker.createContainer(options);
      // /input is mounted only at start, so copy source after the tmpfs exists.
      options.Env = options.Env || [];
      await container.start();
      // Entrypoint waits for this first source archive.
      await writeInput(container, input, 'react-native');
      const info = await container.inspect();
      let target;
      if (process.env.RUNNING_IN_DOCKER === '1') {
        await network.connect({ Container: process.env.HOSTNAME });
        const address = Object.values(info.NetworkSettings.Networks)[0].IPAddress;
        target = 'http://' + address + ':5173';
      } else {
        // Docker does not publish ports on internal networks. A trusted, fixed-
        // destination relay exposes only Vite to the host, without giving the
        // source worker an external network route (including Docker Desktop).
        const address = Object.values(info.NetworkSettings.Networks)[0].IPAddress;
        const relayOptions = containerOptions('react-native', this.runner.images);
        relayOptions.Entrypoint = ['node', '-e', "const net=require('net');net.createServer(s=>{const p=net.connect(5173,process.argv[1]);s.pipe(p).pipe(s);s.on('error',()=>p.destroy());p.on('error',()=>s.destroy());s.on('close',()=>p.destroy())}).listen(5174,'0.0.0.0')", address];
        relayOptions.NetworkDisabled = false;
        relayOptions.HostConfig.NetworkMode = 'bridge';
        relayOptions.HostConfig.Memory = relayOptions.HostConfig.MemorySwap = 128 * 1024 ** 2;
        relayOptions.ExposedPorts = { '5174/tcp': {} };
        relayOptions.HostConfig.PortBindings = { '5174/tcp': [{ HostIp: '127.0.0.1', HostPort: '' }] };
        relay = await docker.createContainer(relayOptions);
        await network.connect({ Container: relay.id });
        await relay.start();
        const relayInfo = await relay.inspect();
        target = 'http://127.0.0.1:' + relayInfo.NetworkSettings.Ports['5174/tcp'][0].HostPort;
      }
      const live = { container, relay, network, target, input };
      this.active.set(id, live);
      const started = Date.now();
      while (true) {
        try {
          const response = await fetch(target + base, { signal: AbortSignal.timeout(2000) });
          if (response.ok) break;
        } catch {}
        if (Date.now() - started > 60000) {
          const logs = await container.logs({ stdout: true, stderr: true });
          throw new Error('Vite failed to start: ' + logs.toString().slice(-6000));
        }
        await new Promise(resolve => setTimeout(resolve, 250));
      }
      onLog('system', 'Vite connected. Compatible edits use React Fast Refresh; native APIs are unavailable in this web runtime.');
      return live;
    } catch (error) {
      this.active.delete(id);
      if (container) await container.remove({ force: true, v: true }).catch(() => {});
      if (relay) await relay.remove({ force: true, v: true }).catch(() => {});
      await network.remove().catch(() => {});
      throw error;
    }
  }
  async update(id, files, revision) {
    const live = this.active.get(id);
    if (!live) throw new Error('Vite session is no longer available. Restart preview.');
    live.input = { ...live.input, files, revision };
    await writeInput(live.container, live.input, 'react-native');
    return live;
  }
  async stop(id) {
    const live = this.active.get(id); if (!live) return;
    this.active.delete(id);
    await live.container.remove({ force: true, v: true }).catch(() => {});
    if (live.relay) await live.relay.remove({ force: true, v: true }).catch(() => {});
    if (process.env.RUNNING_IN_DOCKER === '1') await live.network.disconnect({ Container: process.env.HOSTNAME, Force: true }).catch(() => {});
    await live.network.remove().catch(() => {});
  }
  proxy(id, req, res) {
    const live = this.active.get(id);
    if (!live) return res.status(410).send('Runtime expired.');
    const target = new URL(live.target);
    const upstream = http.request({ hostname: target.hostname, port: target.port, method: req.method, path: req.originalUrl || req.url,
      headers: { accept: req.headers.accept || '*/*', host: 'localhost', 'content-type': req.headers['content-type'] || 'text/plain' } }, response => {
      // Preserve preview CSP and never propagate cookies from submitted source.
      res.status(response.statusCode || 502);
      for (const name of ['content-type', 'content-length', 'content-encoding']) if (response.headers[name]) res.setHeader(name, response.headers[name]);
      response.pipe(res);
    });
    upstream.setTimeout(30000, () => upstream.destroy());
    upstream.on('error', () => { if (!res.headersSent) res.status(502).send('Vite worker unavailable.'); else res.end(); });
    req.pipe(upstream);
  }
  upgrade(id, req, socket, head) {
    const live = this.active.get(id); if (!live) return socket.destroy();
    const target = new URL(live.target);
    const headers = { ...req.headers, host: 'localhost' }; delete headers.cookie; delete headers.authorization;
    const upstream = http.request({ hostname: target.hostname, port: target.port, path: req.url, headers });
    upstream.on('upgrade', (response, peer, rest) => {
      socket.write('HTTP/1.1 101 Switching Protocols\r\n' + Object.entries(response.headers).map(([key, value]) => key + ': ' + value).join('\r\n') + '\r\n\r\n');
      if (rest.length) socket.write(rest); if (head.length) peer.write(head);
      socket.pipe(peer).pipe(socket); socket.on('error', () => peer.destroy()); peer.on('error', () => socket.destroy());
    });
    upstream.on('error', () => socket.destroy()); upstream.on('response', () => socket.destroy()); upstream.end();
  }
}
module.exports = { LiveRuntimeManager };
