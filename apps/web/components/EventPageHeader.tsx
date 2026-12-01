'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LanguageSwitcher, T } from '@/lib/i18n';
import { getAccessToken, getRefreshToken, refreshAccessToken, clearTokens } from '@/lib/auth';

export default function EventPageHeader() {
  const [user, setUser] = useState<any>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadUser() {
      try {
        let token = getAccessToken();
        if (!token) {
          if (active) setChecked(true);
          return;
        }
        let response = await fetch('/api/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 401) {
          token = await refreshAccessToken();
          if (token) {
            response = await fetch('/api/me', {
              headers: { Authorization: `Bearer ${token}` },
            });
          }
        }
        if (!active) return;
        if (response.ok) {
          setUser(await response.json());
        } else if (response.status === 401) {
          clearTokens();
        }
      } catch {
        // Keep the current local session intact if the profile endpoint is temporarily unavailable.
      } finally {
        if (active) setChecked(true);
      }
    }
    loadUser();
    return () => { active = false; };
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
        // Local sign-out still proceeds if the API is unavailable.
      }
    }
    clearTokens();
    setUser(null);
    window.location.href = '/';
  }

  return (
    <header className="be-c-event-header">
      <Link href="/" aria-label="BALKAN EVENTS - Početna" className="be-c-back">←</Link>
      <Link href="/" className="font-bold text-inherit no-underline" aria-label="BALKAN EVENTS - Početna">
        <strong>Balkan Events</strong>
      </Link>
      <LanguageSwitcher className="be-c-language" />
      {!checked ? (
        <span className="be-c-login" aria-hidden="true" />
      ) : user ? (
        <div className="flex items-center gap-2">
          <Link href="/profile" className="be-c-login">
            {user.full_name || user.email?.split('@')[0] || 'Profil'}
          </Link>
          <button type="button" onClick={logout} className="be-c-login">
            <T k="logout"/>
          </button>
        </div>
      ) : (
        <Link href="/login" className="be-c-login"><T k="login"/></Link>
      )}
    </header>
  );
}
