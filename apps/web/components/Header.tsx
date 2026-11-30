'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getAccessToken, refreshAccessToken, clearTokens } from '@/lib/auth';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function loadUser() {
      let token = getAccessToken();
      if (!token) return;
      let response = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      if (response.status === 401) {
        token = await refreshAccessToken();
        if (!token) { clearTokens(); return; }
        response = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      }
      if (response.ok) setUser(await response.json());
    }
    loadUser();
  }, []);

  function logout() {
    clearTokens();
    setUser(null);
    window.location.href = '/';
  }

  return (
    <header className="be-site-header">
      <div className="be-site-header-inner">
        <Link href="/" aria-label="Balkan Events početna" className="be-site-brand be-site-brand-wordmark">
          Balkan Events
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
              <Link href="/profile" className="be-site-login">{user.first_name || user.email?.split('@')[0]}</Link>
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
        {user ? <><Link href="/profile" onClick={() => setOpen(false)}>Moj profil</Link><Link href="/my-tickets" onClick={() => setOpen(false)}>Moje ulaznice</Link><button type="button" onClick={() => { setOpen(false); logout(); }} className="be-site-mobile-logout">Odjava</button></> : <Link href="/login" onClick={() => setOpen(false)}>Prijava</Link>}
      </nav>}
    </header>
  );
}
