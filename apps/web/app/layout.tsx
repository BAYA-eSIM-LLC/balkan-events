import './globals.css';
import './portal-welcome.css';
import Header from '@/components/Header';
import EventChat from '@/components/EventChat';
import PortalWelcome from '@/components/PortalWelcome';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: { default: 'BALKAN EVENTS', template: '%s | BALKAN EVENTS' },
  description: 'Pronađi događaje na Balkanu i u Evropi. Koncerti, festivali, sport, kultura.',
  openGraph: { title: 'BALKAN EVENTS', description: 'Svi događaji na jednom mjestu', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bs">
      <body className="app-body">
        <PortalWelcome />
        <Header />
        <EventChat />
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">{children}</main>
        <footer className="mt-12 border-t border-orange-100 bg-white/80 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-8">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-8 gap-y-6 px-5 sm:px-6">
            <nav aria-label="Informacije" className="grid content-start gap-3 text-sm font-semibold text-slate-600">
              <Link className="hover:text-orange-700" href="/privacy">Privatnost</Link>
              <Link className="hover:text-orange-700" href="/terms">Uslovi korištenja</Link>
            </nav>
            <nav aria-label="Podrška" className="grid content-start gap-3 text-sm font-semibold text-slate-600">
              <Link className="hover:text-orange-700" href="/refund">Povrat novca</Link>
              <Link className="hover:text-orange-700" href="/support">Podrška</Link>
            </nav>
            <div className="col-span-2 border-t border-orange-100 pt-5 text-xs leading-5 text-slate-500 sm:text-sm">
              © {new Date().getFullYear()} BALKAN EVENTS. Sva prava zadržana.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
