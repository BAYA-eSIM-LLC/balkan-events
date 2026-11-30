'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Početna', icon: 'M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9.5 20v-6h5v6' },
  { href: '/search', label: 'Pretraga', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
  { href: '/my-tickets', label: 'Ulaznice', icon: 'M4 7V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 10v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-10Z' },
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
