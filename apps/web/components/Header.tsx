'use client';
import Link from 'next/link';
import { useState } from 'react';

export default function Header() {
  const [menu, setMenu] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand-mark" aria-label="BALKAN EVENTS početna">
          <span className="brand-icon">✦</span><span className="brand-name">BALKAN<br/><b>EVENTS</b></span>
        </Link>
        <div className="header-actions">
          <Link href="/search" className="header-icon" aria-label="Pretraga">⌕</Link>
          <button className="header-icon" onClick={() => setMenu(!menu)} aria-label="Meni">{menu ? '×' : '☰'}</button>
        </div>
        {menu && <nav className="mobile-menu"><Link href="/search">Događaji</Link><Link href="/categories">Kategorije</Link><Link href="/login">Prijava</Link><Link href="/support">Podrška</Link></nav>}
      </div>
    </header>
  );
}
