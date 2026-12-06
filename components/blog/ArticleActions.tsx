'use client'
import { Copy, Printer } from 'lucide-react'
import { toast } from 'sonner'
export function ArticleActions() {
  return <div className="flex flex-wrap gap-3 print:hidden"><button onClick={async () => { try { await navigator.clipboard.writeText(window.location.href); toast.success('Article link copied') } catch { toast.error('Clipboard unavailable. Copy the address from your browser.') } }} className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm"><Copy size={16} /> Copy article link</button><button onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm"><Printer size={16} /> Print</button></div>
}
