import type { Metadata } from 'next'
import { ContentPage } from '@/components/home/ContentPage'
import { ContactForm } from '@/components/home/ContactForm'
export const metadata: Metadata = { title: 'Contact — MOBOUI', description: 'Share feedback about the MOBOUI component library.' }
export default function ContactPage() {
  return <ContentPage eyebrow="Contact" title="Make the next version better." intro="Found an issue or have a component idea? Draft your feedback here. This local demo validates your message; it does not send email."><ContactForm /><section><h2>Send feedback to the project</h2><p>For an actual bug report or feature request, open an issue on the <a href="https://github.com/abhinav28birajdar/MoboUI/issues" target="_blank" rel="noreferrer">MOBOUI repository</a>. Include the component name, framework, expected result, and a minimal reproduction. Leave credentials and private project details out of public issues.</p></section></ContentPage>
}
