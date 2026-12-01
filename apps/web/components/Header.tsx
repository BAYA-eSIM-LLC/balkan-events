'use client';

import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import UserAccountLink from '@/components/UserAccountLink';
import { useState } from 'react';
import { LanguageSwitcher, T } from '@/lib/i18n';
import { useAuthSession } from '@/lib/useAuthSession';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { user, status, hasToken, logout } = useAuthSession();
  const signedIn = status === 'authenticated' || (status === 'unavailable' && hasToken);

  return (
    <header className="be-site-header">
      <div className="be-site-header-inner">
        <BrandLogo variant="header" />
        <nav className="be-site-desktop-nav" aria-label="Glavna navigacija">
          <Link href="/search"><T k="events"/></Link>
          <Link href="/categories"><T k="categories"/></Link>
          <Link href="/cities"><T k="cities"/></Link>
        </nav>
        <div className="be-site-header-actions">
          <LanguageSwitcher className="be-language-control" />
          {signedIn ? (
            <>
              <Link href="/profile" className="be-site-login be-site-account-link">{user?.full_name || user?.name || user?.email?.split('@')[0] || 'Moj profil'}</Link>
              <button type="button" onClick={logout} className="be-site-logout"><T k="logout"/></button>
            </>
          ) : status === 'checking' ? (
            <span className="be-site-login" aria-label="Provjera korisničke sesije">…</span>
          ) : (
            <UserAccountLink className="be-site-login" />
          )}
          <button type="button" onClick={() => setOpen(!open)} className="be-site-menu" aria-label={open ? "Zatvori meni" : "Otvori meni"} aria-expanded={open}>
            <span/><span/><span/>
          </button>
        </div>
      </div>
      {open && <nav className="be-site-mobile-menu" aria-label="Mobilna navigacija">
        <Link href="/search" onClick={() => setOpen(false)}><T k="events"/></Link>
        <Link href="/categories" onClick={() => setOpen(false)}><T k="categories"/></Link>
        <Link href="/cities" onClick={() => setOpen(false)}><T k="cities"/></Link>
        {signedIn ? (
          <>
            <Link href="/profile" onClick={() => setOpen(false)}><T k="myProfile"/> · {user?.full_name || user?.name || user?.email?.split('@')[0] || 'Moj profil'}</Link>
            <Link href="/my-tickets" onClick={() => setOpen(false)}><T k="myTickets"/></Link>
            <Link href="/wallet" onClick={() => setOpen(false)}><T k="wallet"/></Link>
            <button type="button" onClick={() => { setOpen(false); void logout(); }} className="be-site-mobile-logout"><T k="logout"/></button>
          </>
        ) : status === 'checking' ? (
          <span aria-live="polite">Provjera prijave…</span>
        ) : <Link href="/login" onClick={() => setOpen(false)}><T k="login"/></Link>}
      </nav>}
    </header>
  );
}
