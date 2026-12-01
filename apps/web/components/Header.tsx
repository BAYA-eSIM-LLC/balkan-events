'use client';

import Link from 'next/link';
import { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import { LanguageSwitcher, T } from '@/lib/i18n';
import { useAuthSession } from '@/lib/useAuthSession';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { user, status, hasToken, logout } = useAuthSession();
  const signedIn = status === 'authenticated' || (status === 'unavailable' && hasToken);
  const label = user?.full_name || user?.name || user?.email?.split('@')[0] || 'Moj profil';
  const displayName = label.trim().split(/\s+/)[0] || label;
  const initials = label.trim().split(/[\s._-]+/).filter(Boolean).slice(0, 2)
    .map(part => part[0]).join('').toUpperCase() || 'BE';

  return (
    <header className="be-site-header be-unified-header">
      <div className="be-site-header-inner">
        <BrandLogo variant="header" />
        <div className="be-site-header-actions">
          <LanguageSwitcher className="be-language-control" />
          {signedIn ? (
            <Link href="/profile" className="be-unified-account" aria-label={`Otvori profil: ${label}`}>
              <span className="be-unified-account-initials" aria-hidden="true">{initials}</span>
              <span className="be-unified-account-name">{displayName}</span>
            </Link>
          ) : status === 'checking' ? (
            <span className="be-unified-account be-unified-account-loading" aria-label="Provjera korisničke sesije">…</span>
          ) : (
            <Link href="/login" className="be-unified-login"><T k="login"/></Link>
          )}
          <button type="button" onClick={() => setOpen(value => !value)} className="be-site-menu"
            aria-label={open ? 'Zatvori meni' : 'Otvori meni'} aria-expanded={open}>
            <span/><span/><span/>
          </button>
        </div>
      </div>
      {open && (
        <nav className="be-site-mobile-menu be-unified-menu" aria-label="Glavna navigacija">
          <Link href="/" onClick={() => setOpen(false)}><T k="home"/></Link>
          <Link href="/search" onClick={() => setOpen(false)}><T k="events"/></Link>
          <Link href="/categories" onClick={() => setOpen(false)}><T k="categories"/></Link>
          <Link href="/cities" onClick={() => setOpen(false)}><T k="cities"/></Link>
          {signedIn ? (
            <>
              <Link href="/my-tickets" onClick={() => setOpen(false)}><T k="myTickets"/></Link>
              <Link href="/wallet" onClick={() => setOpen(false)}><T k="wallet"/></Link>
              <Link href="/profile" onClick={() => setOpen(false)}><T k="myProfile"/></Link>
              <button type="button" onClick={() => { setOpen(false); void logout(); }} className="be-site-mobile-logout"><T k="logout"/></button>
            </>
          ) : status === 'checking' ? (
            <span aria-live="polite">Provjera prijave…</span>
          ) : <Link href="/login" onClick={() => setOpen(false)}><T k="login"/></Link>}
        </nav>
      )}
    </header>
  );
}
