import type { Metadata } from 'next'
import Link from 'next/link'
import { ContentPage } from '@/components/home/ContentPage'

export const metadata: Metadata = { title: 'About — MOBOUI', description: 'Reusable mobile interfaces, inspectable code, and an honest preview workflow.' }
export default function AboutPage() {
  return <ContentPage eyebrow="About MOBOUI" title="Less setup. More thoughtful interfaces." intro="MOBOUI brings mobile components, screen patterns, and editable examples into one workspace for Flutter, React Native, and Expo developers.">
    <section><h2>Our mission</h2><p>Make the small decisions in mobile UI easier to inspect and reuse. Start with a component, try its interactions, read the implementation, and adapt the source to your app. MOBOUI is an independent project by Abhinav Birajdar.</p></section>
    <section><h2>Principles</h2><div className="grid gap-4 sm:grid-cols-2">{[['Code you can inspect', 'Examples should explain their state, dependencies, and supported execution environment.'], ['Useful without an account', 'Favorites, projects, themes, and local contributions stay available in your browser.'], ['Accessibility is interaction design', 'Labels, focus, readable text, and clear feedback are part of each component, not decorative extras.'], ['Clear preview boundaries', 'A web-twin demonstrates a pattern. A browser runtime executes supported source. Native testing needs a real device or emulator.']].map(([title, body]) => <div key={title} className="rounded-xl border p-5"><h3 className="mb-2 font-semibold">{title}</h3><p>{body}</p></div>)}</div></section>
    <section><h2>Explore the workspace</h2><p>Browse the <Link href="/components">component library</Link>, inspect complete <Link href="/screens">screen patterns</Link>, or use the <Link href="/playground">playground</Link> to run supported examples. <Link href="/themes">Theme Studio</Link> helps you experiment with colors and export a starting theme.</p></section>
    <section><h2>Direction</h2><p>The roadmap centers on stronger native-device validation, broader assistive-technology coverage, and more focused examples of real application flows. The <Link href="/changelog">changelog</Link> records implemented work. Ideas and reproducible bug reports belong in the <a href="https://github.com/abhinav28birajdar/MoboUI/issues" target="_blank" rel="noreferrer">repository issue tracker</a>.</p></section>
  </ContentPage>
}
