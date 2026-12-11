import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:{default:'Kerala Muslim Jamaath | Community, Service, Solidarity',template:'%s | Kerala Muslim Jamaath'},description:'A bilingual public website preview for Kerala Muslim Jamaath.',...(process.env.NEXT_PUBLIC_SITE_URL?{metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL)}:{}),openGraph:{type:'website',siteName:'Kerala Muslim Jamaath',locale:'en_IN'},robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
