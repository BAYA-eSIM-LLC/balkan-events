'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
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
        <Link href="/" aria-label="BALKAN EVENTS početna" className="be-site-brand be-site-brand-wordmark">
          <span className="be-site-brand-mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 7h22v5a4 4 0 0 0 0 8v5H5v-5a4 4 0 0 0 0-8V7Z" fill="currentColor"/><path d="M16 9v14" stroke="#fff" strokeWidth="1.6" strokeDasharray="2.5 2.5"/></svg></span>
          <span><strong>BALKAN</strong><strong>EVENTS</strong></span>
        </Link>
        <nav className="be-site-desktop-nav" aria-label="Glavna navigacija">
          <Link href="/search">Događaji</Link><Link href="/categories">Kategorije</Link><Link href="/cities">Gradovi</Link>
        </nav>
        <div className="be-site-header-actions">
          <label className="be-language-control" aria-label="Odaberi jezik">
            <span aria-hidden="true">◎</span>
            <select defaultValue="BS" aria-label="Jezik" onChange={(event) => { try { localStorage.setItem('balkan-language', event.target.value); } catch {} }}>
              <option value="BS">BS</option><option value="HR">HR</option><option value="EN">EN</option>
            </select>
          </label>
          {user ? (
            <>
              <Link href="/profile" className="be-site-login">{user.full_name || user.email?.split('@')[0]}</Link>
              <button onClick={logout} className="be-site-logout">Odjava</button>
            </>
          ) : <Link href="/login" className="be-site-login">Prijava</Link>}
          <button type="button" onClick={() => setOpen(!open)} className="be-site-menu" aria-label={open ? "Zatvori meni" : "Otvori meni"} aria-expanded={open}>
            <span/><span/><span/>
          </button>
        </div>
      </div>
      {open && <nav className="be-site-mobile-menu" aria-label="Mobilna navigacija">
        <Link href="/search" onClick={() => setOpen(false)}>Događaji</Link>
        <Link href="/categories" onClick={() => setOpen(false)}>Kategorije</Link>
        <Link href="/cities" onClick={() => setOpen(false)}>Gradovi</Link>
        {user ? <><Link href="/profile" onClick={() => setOpen(false)}>Moj profil</Link><Link href="/my-tickets" onClick={() => setOpen(false)}>Moje ulaznice</Link><Link href="/wallet" onClick={() => setOpen(false)}>Wallet</Link><button type="button" onClick={() => { setOpen(false); logout(); }} className="be-site-mobile-logout">Odjava</button></> : <Link href="/login" onClick={() => setOpen(false)}>Prijava</Link>}
      </nav>}
    </header>
  );
}
