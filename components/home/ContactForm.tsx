'use client'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { CheckCircle2, Copy } from 'lucide-react'
import { toast } from 'sonner'
const schema = z.object({ name: z.string().trim().min(2, 'Enter at least 2 characters.').max(100), email: z.string().trim().email('Enter a valid email address.'), topic: z.enum(['Feedback', 'Bug report', 'Component request']), message: z.string().trim().min(20, 'Please include at least 20 characters.').max(5000, 'Keep the message below 5,000 characters.') })
type Values = z.infer<typeof schema>
export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState<Values | null>(null)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = schema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!parsed.success) { setErrors(Object.fromEntries(parsed.error.issues.map(issue => [String(issue.path[0]), issue.message]))); return }
    setErrors({}); setSubmitted(parsed.data)
  }
  if (submitted) return <div className="rounded-2xl border p-6 sm:p-8" role="status"><CheckCircle2 className="mb-4 size-7 text-emerald-600" /><h2>Message validated</h2><p>Thanks, {submitted.name}. Your draft is ready to copy. Nothing was sent or stored.</p><div className="mt-5 flex flex-wrap gap-3"><button className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4" onClick={async () => { try { await navigator.clipboard.writeText(`${submitted.topic}\n\n${submitted.message}\n\n${submitted.name} (${submitted.email})`); toast.success('Feedback copied') } catch { toast.error('Clipboard access is unavailable') } }}><Copy size={16} /> Copy draft</button><button className="min-h-11 rounded-lg border px-4" onClick={() => setSubmitted(null)}>Write another</button></div></div>
  return <form onSubmit={submit} noValidate className="space-y-5 rounded-2xl border bg-[var(--color-bg-surface)] p-6 sm:p-8">
    {(['name', 'email'] as const).map(name => <div key={name}><label htmlFor={`contact-${name}`} className="mb-2 block text-sm font-medium capitalize">{name === 'name' ? 'Name' : 'Email'}</label><input id={`contact-${name}`} name={name} type={name === 'email' ? 'email' : 'text'} autoComplete={name} required maxLength={name === 'name' ? 100 : 254} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `error-${name}` : undefined} className="min-h-11 w-full rounded-lg border bg-[var(--color-bg-dark)] px-3" />{errors[name] && <p id={`error-${name}`} role="alert" className="mt-1 text-sm !text-red-600">{errors[name]}</p>}</div>)}
    <div><label htmlFor="contact-topic" className="mb-2 block text-sm font-medium">Topic</label><select id="contact-topic" name="topic" className="min-h-11 w-full rounded-lg border bg-[var(--color-bg-dark)] px-3"><option>Feedback</option><option>Bug report</option><option>Component request</option></select></div>
    <div><label htmlFor="contact-message" className="mb-2 block text-sm font-medium">Message</label><textarea id="contact-message" name="message" rows={6} required maxLength={5000} aria-invalid={Boolean(errors.message)} aria-describedby="contact-hint" className="w-full rounded-lg border bg-[var(--color-bg-dark)] p-3" /><p id="contact-hint" className="text-sm">20–5,000 characters. Do not include passwords or access tokens.</p>{errors.message && <p role="alert" className="mt-1 text-sm !text-red-600">{errors.message}</p>}</div><button type="submit" className="min-h-11 rounded-lg bg-fuchsia-600 px-5 font-medium text-white hover:bg-fuchsia-700">Validate message</button>
  </form>
}
