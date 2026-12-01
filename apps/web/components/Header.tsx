'use client';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { useState, useEffect } from 'react';
import { LanguageSwitcher, T } from '@/lib/i18n';
import { getAccessToken, getRefreshToken, refreshAccessToken, clearTokens } from '@/lib/auth';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function loadUser() {
      let token = getAccessToken();
      if (!token) return;
      let response = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } });
      if (response.status === 401) {
        token = await refreshAccessToken();
        if (!token) { clearTokens(); return; }
        response = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } });
      }
      if (response.ok) setUser(await response.json());
    }
    loadUser();
  }, []);

  async function logout() {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
          keepalive: true,
        });
      } catch {
        // Local sign-out still proceeds if the API is temporarily unreachable.
      }
    }
    clearTokens();
    setUser(null);
    setOpen(false);
    window.location.href = '/';
  }

  return (
    <header className="be-site-header">
      <div className="be-site-header-inner">
        <BrandLogo variant="header" />
        <nav className="be-site-desktop-nav" aria-label="Glavna navigacija">
          <Link href="/search"><T k="events"/></Link><Link href="/categories"><T k="categories"/></Link><Link href="/cities"><T k="cities"/></Link>
        </nav>
        <div className="be-site-header-actions">
          <LanguageSwitcher className="be-language-control" />
          {user ? (
            <>
              <Link href="/profile" className="be-site-login">{user.full_name || user.email?.split('@')[0]}</Link>
              <button onClick={logout} className="be-site-logout"><T k="logout"/></button>
            </>
          ) : <Link href="/login" className="be-site-login"><T k="login"/></Link>}
          <button type="button" onClick={() => setOpen(!open)} className="be-site-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            <span/><span/><span/>
          </button>
        </div>
      </div>
      {open && <nav className="be-site-mobile-menu" aria-label="Mobilna navigacija">
        <Link href="/search" onClick={() => setOpen(false)}><T k="events"/></Link>
        <Link href="/categories" onClick={() => setOpen(false)}><T k="categories"/></Link>
        <Link href="/cities" onClick={() => setOpen(false)}><T k="cities"/></Link>
        {user ? <><Link href="/profile" onClick={() => setOpen(false)}><T k="myProfile"/></Link><Link href="/my-tickets" onClick={() => setOpen(false)}><T k="myTickets"/></Link><Link href="/wallet" onClick={() => setOpen(false)}><T k="wallet"/></Link><button type="button" onClick={() => { setOpen(false); logout(); }} className="be-site-mobile-logout"><T k="logout"/></button></> : <Link href="/login" onClick={() => setOpen(false)}><T k="login"/></Link>}
      </nav>}
    </header>
  );
}
