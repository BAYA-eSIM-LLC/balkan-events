'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Početna', icon: '⌂', match: (path: string) => path === '/' },
  { href: '/search', label: 'Pretraga', icon: '⌕', match: (path: string) => path.startsWith('/search') },
  { href: '/search?city=Mostar', label: 'Gradovi', icon: '⊕', match: (path: string) => path.startsWith('/cities') },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="be-bottom-nav" aria-label="Brza navigacija">
      {items.map(item => {
        const active = item.match(pathname);
        return <Link key={item.label} href={item.href} aria-current={active ? 'page' : undefined} className={active ? 'is-active' : ''}>
          <span aria-hidden="true">{item.icon}</span><small>{item.label}</small>
        </Link>;
      })}
    </nav>
  );
}
