import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'BALKAN EVENTS | Admin Control Center', description: 'Secure administration workspace for BALKAN EVENTS.', robots: { index: false, follow: false } };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="bs"><body>{children}</body></html>; }
