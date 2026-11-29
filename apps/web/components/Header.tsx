'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { authFetch, getRefreshToken, clearTokens } from '@/lib/auth';

export default function Header() {
  const pathname = usePathname() || '';
  const isLoginPage = pathname === '/login';
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    let active = true;
    async function loadUser() {
      if (!localStorage.getItem('token')) {
        if (active) setUser(null);
        return;
      }
      try {
        const response = await authFetch('/me');
        if (response.ok && active) setUser(await response.json());
        else if (response.status === 401 && active) setUser(null);
      } catch {
        // Keep the public navigation usable if the account endpoint is temporarily unavailable.
      }
    }
    const onAuthChange = () => { void loadUser(); };
    void loadUser();
    window.addEventListener('balkan-auth-change', onAuthChange);
    return () => {
      active = false;
      window.removeEventListener('balkan-auth-change', onAuthChange);
    };
  }, []);

  async function logout() {
    const refresh = getRefreshToken();
    if (refresh) {
      try { await fetch('/api/auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: refresh }) }); } catch {}
    }
    clearTokens();
    setUser(null);
    window.location.href = '/';
  }

  return (
    <header className="be-site-header">
      <div className="be-site-header-inner">
        <Link href="/" aria-label="Balkan Events početna" className={isLoginPage || user ? "text-[28px] leading-none font-extrabold tracking-tight text-[#171717] no-underline" : "be-site-brand"}>
          {isLoginPage || user ? "Balkan Events" : <>
            <span className="be-site-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
            <span className="be-site-brand-name"><b>BALKAN</b><strong>EVENTS</strong></span>
          </>}
        </Link>
        <nav className="be-site-desktop-nav" aria-label="Glavna navigacija">
          <Link href="/search">Događaji</Link><Link href="/categories">Kategorije</Link><Link href="/cities">Gradovi</Link>
        </nav>
        <div className="be-site-header-actions">
          {user ? (
            <>
              <Link href="/profile" className="be-site-login">{user.full_name || user.first_name || user.email?.split('@')[0]}</Link>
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
        {user ? <Link href="/profile" onClick={() => setOpen(false)}>Moj profil</Link> : <Link href="/login" onClick={() => setOpen(false)}>Prijava</Link>}
      </nav>}
    </header>
  );
}
