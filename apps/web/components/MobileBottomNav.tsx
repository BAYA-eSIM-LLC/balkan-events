'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Početna', icon: '⌂' },
  { href: '/search', label: 'Pretraga', icon: '⌕' },
  { href: '/cities', label: 'Gradovi', icon: '⌖' },
  { href: '/profile', label: 'Profil', icon: '♙' },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  return <nav className="v5-bottom-nav" aria-label="Mobilna navigacija">
    {items.map(item => <Link key={item.href} href={item.href} className={pathname === item.href ? 'active' : ''} aria-current={pathname === item.href ? 'page' : undefined}>
      <span aria-hidden="true">{item.icon}</span><small>{item.label}</small>
    </Link>)}
  </nav>;
}
