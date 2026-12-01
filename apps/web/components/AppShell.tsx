'use client';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomNav from '@/components/BottomNav';
import HomeBottomNav from '@/components/HomeBottomNav';
import { I18nProvider } from '@/lib/i18n';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '';
  if (path.startsWith('/admin')) return <div className="min-h-screen bg-[#07071a] text-white">{children}</div>;
  const isVersionC = path === '/' || path === '/search' || path === '/login' || path === '/register' || path === '/wallet' || path === '/my-tickets' || path === '/profile' || (path.startsWith('/events/') && path.split('/').filter(Boolean).length === 2);
  if (isVersionC) {
    const needsAccountHeader = path === '/wallet' || path === '/my-tickets' || path === '/profile';
    const hasMainNav = path === '/' || path === '/search' || path === '/wallet' || path === '/my-tickets' || path === '/profile' || (path.startsWith('/events/') && path.split('/').filter(Boolean).length === 2);
    return <I18nProvider>{needsAccountHeader && <Header />}<main id="main" className={`be-c-shell-main be-c-app-main ${needsAccountHeader ? 'be-c-account-main' : ''}`}>{children}</main>{hasMainNav && <HomeBottomNav />}</I18nProvider>;
  }
  return <I18nProvider><Header /><main id="main" className="pt-[70px] pb-36 md:pb-8">{children}</main><Footer /><BottomNav /></I18nProvider>;
}
