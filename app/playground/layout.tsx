import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CommandSearchModal } from '@/components/layout/CommandSearchModal'
export default function PlaygroundLayout({children}:{children:React.ReactNode}) {
 return <div className="min-h-screen"><Navbar/><main id="main-content" className="pt-16">{children}</main><Footer/><CommandSearchModal/></div>
}
