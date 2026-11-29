'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="be-header">
      <div className="be-header-inner">
        <Link href="/" aria-label="BALKAN EVENTS početna" className="be-brand">
          <span className="be-brand-mark" aria-hidden="true">B</span>
          <span className="be-brand-name">BALKAN<span>EVENTS</span></span>
        </Link>
        <nav className="be-desktop-nav" aria-label="Glavna navigacija">
          <Link href="/search">Događaji</Link>
          <Link href="/categories">Kategorije</Link>
          <Link href="/search?date_preset=next30">Uskoro</Link>
        </nav>
        <div className="be-header-actions">
          <Link href="/login" className="be-login">Prijava</Link>
          <button type="button" aria-label="Otvori meni" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="be-menu-button">
            <span/><span/><span/>
          </button>
        </div>
      </div>
      {menuOpen && <nav className="be-mobile-menu" aria-label="Meni">
        <Link href="/search" onClick={() => setMenuOpen(false)}>Događaji</Link>
        <Link href="/categories" onClick={() => setMenuOpen(false)}>Kategorije</Link>
        <Link href="/search?date_preset=next30" onClick={() => setMenuOpen(false)}>Uskoro</Link>
        <Link href="/login" onClick={() => setMenuOpen(false)}>Moj profil</Link>
      </nav>}
    </header>
  );
}
