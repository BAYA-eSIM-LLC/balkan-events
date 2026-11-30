'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { authFetch, clearTokens, getAccessToken, getRefreshToken } from '@/lib/auth';
import { useLanguage } from '@/components/LanguageProvider';

type Account = { full_name?: string | null; first_name?: string | null; name?: string | null; email?: string; role?: string | null };

export default function HomeAuthButton() {
  const { t } = useLanguage();
  const [user, setUser] = useState<Account | null>(null);
  const [open, setOpen] = useState(false);

  const loadUser = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      return;
    }
    try {
      const response = await authFetch('/me');
      if (response.ok) {
        const account = await response.json();
        const role = String(account?.role || '').toLowerCase().replace(/[^a-z]/g, '');
        if (role === 'admin' || role === 'superadmin') {
          setUser(null);
          setOpen(false);
          window.location.replace('/admin');
          return;
        }
        setUser(account);
      } else setUser(null);
    } catch {
      // Keep the homepage available if the account service is temporarily unavailable.
    }
  }, []);

  useEffect(() => {
    void loadUser();
    const onAuthChange = () => { void loadUser(); };
    window.addEventListener('balkan-auth-change', onAuthChange);
    window.addEventListener('storage', onAuthChange);
    return () => {
      window.removeEventListener('balkan-auth-change', onAuthChange);
      window.removeEventListener('storage', onAuthChange);
    };
  }, [loadUser]);

  async function logout() {
    const refresh = getRefreshToken();
    if (refresh) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refresh }),
        });
      } catch {
        // Local logout must still complete if the network is unavailable.
      }
    }
    clearTokens();
    setUser(null);
    setOpen(false);
    window.location.href = '/';
  }

  const candidates = [user?.full_name, user?.first_name, user?.name];
  const label = candidates.find(value => value?.trim())?.trim() || user?.email?.split('@')[0] || 'Moj račun';

  return (
    <div className="be-c-account-menu">
      {user ? (
        <>
          <Link href="/profile" className="be-c-account-quick-link">Moj račun</Link>
          <button type="button" className="be-c-account-quick-logout" onClick={logout}>Odjava</button>
        </>
      ) : (
        <Link href="/login" className="be-c-account-quick-link">{t('login')}</Link>
      )}
      <button
        type="button"
        className="be-c-menu-button"
        onClick={() => setOpen(value => !value)}
        aria-label={open ? 'Zatvori izbornik' : 'Otvori izbornik'}
        aria-expanded={open}
      >
        <span /><span /><span />
      </button>
      {open && (
        <>
          <button className="be-c-menu-backdrop" aria-label="Zatvori izbornik" onClick={() => setOpen(false)} />
          <nav className="be-c-account-dropdown" aria-label="Korisnički izbornik">
            {user ? (
              <>
                <div className="be-c-account-heading">
                  <strong>{label}</strong>
                  {user.email && <small>{user.email}</small>}
                </div>
                <Link href="/profile" onClick={() => setOpen(false)}>Moj profil</Link>
                <Link href="/my-tickets" onClick={() => setOpen(false)}>Moje ulaznice</Link>
                <button type="button" className="be-c-account-logout" onClick={logout}>Odjava</button>
              </>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)}>{t('login')}</Link>
            )}
          </nav>
        </>
      )}
    </div>
  );
}
