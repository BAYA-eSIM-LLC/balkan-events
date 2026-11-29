'use client';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomNav from '@/components/BottomNav';
import VersionCBottomNav from '@/components/VersionCBottomNav';
import { LanguageProvider } from '@/components/LanguageProvider';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '';
  if (path.startsWith('/admin')) {
    return <div className="min-h-screen bg-[#07071a] text-white">{children}</div>;
  }
  const isVersionC = path === '/' || path === '/search' || /^\/events\/[^/]+$/.test(path);
  if (isVersionC) return <LanguageProvider><main id="main" className="be-c-shell-main">{children}</main>{(path === '/' || path === '/search') && <VersionCBottomNav />}</LanguageProvider>;
  const isAccountPage = path === '/profile' || path.startsWith('/profile/') || path === '/my-tickets' || path.startsWith('/my-tickets/');
  return (
    <LanguageProvider>
    <>
      <Header />
      <main id="main" className="pt-[70px] pb-36 md:pb-8">{children}</main>
      <Footer />
      {!isAccountPage && path !== '/login' && <BottomNav />}
    </>
    </LanguageProvider>
  );
}
