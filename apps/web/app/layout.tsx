import './globals.css';
import Header from '@/components/Header';
import EventChat from '@/components/EventChat';
import BottomNav from '@/components/BottomNav';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: { default: 'BALKAN EVENTS', template: '%s | BALKAN EVENTS' },
  description: 'Pronađi događaje na Balkanu. Koncerti, festivali, sport, kultura i ulaznice na jednom mjestu.',
  openGraph: { title: 'BALKAN EVENTS', description: 'Doživi najbolje događaje na Balkanu', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bs">
      <body className="app-body">
        <Header />
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">{children}</main>
        <footer className="be-site-footer">
          <div className="be-footer-links">
            <nav aria-label="Informacije"><Link href="/privacy">Privatnost</Link><Link href="/terms">Uslovi korištenja</Link></nav>
            <nav aria-label="Podrška"><Link href="/refund">Povrat novca</Link><Link href="/support">Podrška</Link></nav>
          </div>
          <div className="be-footer-copy">© {new Date().getFullYear()} BALKAN EVENTS. Sva prava zadržana.</div>
        </footer>
        <BottomNav />
        <EventChat />
      </body>
    </html>
  );
}
