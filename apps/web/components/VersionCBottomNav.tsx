'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/components/LanguageProvider';

export default function VersionCBottomNav() {
  const path = usePathname() || '/';
  const { t } = useLanguage();
  const items = [
    { href: '/', key: 'home' as const, icon: 'M4 11l8-7 8 7v9H4z' },
    { href: '/search', key: 'search' as const, icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    { href: '/cities', key: 'cities' as const, icon: 'M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z' },
  ];
  return (
    <nav className="be-c-bottom-nav" aria-label="Brza navigacija">
      {items.map(item => {
        const active = item.href === '/' ? path === '/' : path === item.href || path.startsWith(item.href + '/');
        return <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon}/></svg>
          {t(item.key)}
        </Link>;
      })}
    </nav>
  );
}
