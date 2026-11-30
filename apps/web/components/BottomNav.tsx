'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Početna', icon: 'M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9.5 20v-6h5v6' },
  { href: '/search', label: 'Pretraga', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
  { href: '/cities', label: 'Gradovi', icon: 'M12 21s7-4.4 7-11a7 7 0 10-14 0c0 6.6 7 11 7 11zm0-8.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z' },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="be-bottom-nav" aria-label="Brza navigacija">
      {items.map(item => {
        const active = item.href === '/' ? path === '/' : path === item.href || path.startsWith(item.href + '/');
        return <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} className={active ? 'is-active' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon}/></svg>
          <small>{item.label}</small>
        </Link>;
      })}
    </nav>
  );
}
