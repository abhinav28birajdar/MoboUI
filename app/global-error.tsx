'use client'
/* A full document navigation recovers even when the root router failed. */
/* eslint-disable @next/next/no-html-link-for-pages */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en"><body style={{ margin: 0, background: '#09090b', color: '#fafafa', fontFamily: 'system-ui, sans-serif' }}><main style={{ maxWidth: 600, margin: '15vh auto', padding: 24 }}><p>MOBOUI</p><h1>We couldn’t load the workspace.</h1><p>Your saved browser data has not been intentionally cleared. Retry the page, or return home.</p><button onClick={reset} style={{ minHeight: 44, padding: '10px 20px', border: 0, borderRadius: 8, background: '#c026d3', color: 'white', cursor: 'pointer' }}>Try again</button><a href="/" style={{ marginLeft: 20, color: 'white' }}>Return home</a></main></body></html>
}
