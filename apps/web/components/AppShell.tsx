'use client';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomNav from '@/components/BottomNav';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '';
  if (path.startsWith('/admin')) return <div className="min-h-screen bg-[#07071a] text-white">{children}</div>;
  const isVersionC = path === '/' || path === '/search' || path === '/login' || path === '/register' || path === '/wallet' || (path.startsWith('/events/') && path.split('/').filter(Boolean).length === 2);
  if (isVersionC) return <main id="main" className="be-c-shell-main">{children}</main>;
  return <><Header /><main id="main" className="pt-[70px] pb-36 md:pb-8">{children}</main><Footer /><BottomNav /></>;
}
