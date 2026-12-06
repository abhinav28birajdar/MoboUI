'use strict';

// This script runs only on the isolated preview origin, never in the Next.js page.
function runtimeBridge(sessionId, revision, parentOrigin) {
  return `(() => {
    const meta = ${JSON.stringify({ source: 'moboui-preview', sessionId, revision })};
    const parentOrigin = ${JSON.stringify(parentOrigin)};
    const send = (type, message, level) => parent.postMessage({ ...meta, type, message, level }, parentOrigin);
    let failure = false;
    const stringify = value => { try { return typeof value === 'string' ? value : JSON.stringify(value); } catch { return String(value); } };
    window.__MOBOUI_READY__ = () => { if (!failure) send('ready'); };
    window.__MOBOUI_ERROR__ = error => { failure = true; send('error', String(error && (error.stack || error.message) || error)); };
    addEventListener('error', event => window.__MOBOUI_ERROR__(event.error || event.message));
    addEventListener('unhandledrejection', event => window.__MOBOUI_ERROR__(event.reason));
    for (const level of ['log', 'info', 'warn', 'error']) {
      const original = console[level].bind(console);
      console[level] = (...args) => { original(...args); send('log', args.map(stringify).join(' ').slice(0, 6000), level); };
    }
    // The page may execute arbitrary user JS; disable persistence on this dedicated origin.
    if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register = () => Promise.reject(new Error('Service workers are disabled in previews.')); } catch {} }
  })();`;
}

module.exports = { runtimeBridge };
