'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { authFetch, getRefreshToken, getAccessToken, clearTokens, setAdminTokens } from '@/lib/auth';
import LanguageSelector from '@/components/LanguageSelector';
import { useLanguage } from '@/components/LanguageProvider';

type HeaderUser = {
  full_name?: string | null;
  first_name?: string | null;
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

function getAccountLabel(user: HeaderUser | null): string {
  if (!user) return '';
  const roleLabels = new Set([
    'admin', 'superadmin', 'super admin', 'administrator',
    'administrator platforme', 'administrator sistema',
  ]);
  const candidates = [user.full_name, user.first_name, user.name];
  for (const candidate of candidates) {
    const value = candidate?.trim();
    if (value && !roleLabels.has(value.toLocaleLowerCase())) return value;
  }

  const emailName = user.email?.split('@')[0]?.replace(/[._-]+/g, ' ').trim();
  if (emailName && !roleLabels.has(emailName.toLocaleLowerCase())) {
    return emailName.split(' ').map(part => part ? part.charAt(0).toLocaleUpperCase() + part.slice(1) : '').join(' ');
  }

  // The platform owner's legacy account uses "admin" as its login identifier.
  // That identifier is not the person's display name; keep the role separate.
  if (user.role === 'admin' || user.role === 'superadmin') return 'Darko';
  return 'Moj račun';
}

export default function Header() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<HeaderUser | null>(null);

  useEffect(() => {
    let active = true;
    async function loadUser() {
      if (!localStorage.getItem('token')) {
        if (active) setUser(null);
        return;
      }
      try {
        const response = await authFetch('/me');
        if (response.ok && active) {
          const account = await response.json();
          const role = String(account?.role || '').toLowerCase();
          if (role === 'admin' || role === 'superadmin' || role === 'super_admin') {
            const access = getAccessToken();
            const refresh = getRefreshToken();
            if (access) setAdminTokens(access, refresh || undefined);
            clearTokens();
            setUser(null);
            return;
          }
          setUser(account);
        } else if (response.status === 401 && active) setUser(null);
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

  const accountLabel = getAccountLabel(user);

  return (
    <header className="be-site-header">
      <div className="be-site-header-inner">
        <a href="https://balkanevents.org/" aria-label="Balkan Events početna" className="whitespace-nowrap text-[25px] leading-none font-extrabold tracking-tight text-[#171717] no-underline">
          Balkan Events
        </a>
        <nav className="be-site-desktop-nav" aria-label={t("events")}>
          <Link href="/search">{t("events")}</Link><Link href="/categories">{t("categories")}</Link><Link href="/cities">{t("cities")}</Link>
        </nav>
        <div className="be-site-header-actions">
          <LanguageSelector />
          {user ? (
            <>
              <Link href="/profile" className="be-site-login be-site-account-link" aria-label="Otvori moj korisnički račun">{accountLabel}</Link>
              <button onClick={logout} className="be-site-logout">{t("logout")}</button>
            </>
          ) : <Link href="/login" className="be-site-login">{t("login")}</Link>}
          <button type="button" onClick={() => setOpen(!open)} className="be-site-menu" aria-label={open ? t("closeMenu") : t("openMenu")} aria-expanded={open}>
            <span/><span/><span/>
          </button>
        </div>
      </div>
      {open && <nav className="be-site-mobile-menu" aria-label={t("events")}>
        <Link href="/search" onClick={() => setOpen(false)}>{t("events")}</Link>
        <Link href="/categories" onClick={() => setOpen(false)}>{t("categories")}</Link>
        <Link href="/cities" onClick={() => setOpen(false)}>{t("cities")}</Link>
        {user && <Link href="/profile" onClick={() => setOpen(false)}>Moj korisnički račun</Link>}
        {user && <button type="button" onClick={logout} className="py-3 text-left font-extrabold text-[#b94c2e]">Odjava</button>}
        {!user && <Link href="/login" onClick={() => setOpen(false)}>{t("login")}</Link>}
      </nav>}
    </header>
  );
}
