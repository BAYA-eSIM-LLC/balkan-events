'use client';

import { useCallback, useEffect, useState } from 'react';
import { clearTokens, getAccessToken, getRefreshToken, refreshAccessToken } from '@/lib/auth';

export type CurrentUser = {
  id?: string | number;
  full_name?: string;
  name?: string;
  email?: string;
};

type AuthStatus = 'checking' | 'authenticated' | 'anonymous' | 'unavailable';

export function useAuthSession() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('checking');
  const [hasToken, setHasToken] = useState(false);

  const loadUser = useCallback(async () => {
    const initialToken = getAccessToken();
    setHasToken(Boolean(initialToken));
    if (!initialToken) {
      setUser(null);
      setStatus('anonymous');
      return;
    }

    setStatus('checking');
    try {
      let token: string | null = initialToken;
      let response = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });

      if (response.status === 401) {
        token = await refreshAccessToken();
        if (token) {
          response = await fetch('/api/me', {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
          });
        }
      }

      if (response.ok) {
        const data = await response.json();
        setUser(data);
        setHasToken(true);
        setStatus('authenticated');
      } else if (response.status === 401) {
        clearTokens();
        setUser(null);
        setHasToken(false);
        setStatus('anonymous');
      } else {
        // A temporary API error must not make a valid local session look signed out.
        setStatus('unavailable');
      }
    } catch {
      setStatus('unavailable');
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadUser();
    };
    const handleAuthChange = () => { void run(); };
    void run();
    window.addEventListener('balkan-auth-change', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);
    return () => {
      active = false;
      window.removeEventListener('balkan-auth-change', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, [loadUser]);

  const logout = useCallback(async () => {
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
        // Local sign-out still proceeds if the API is temporarily unavailable.
      }
    }
    clearTokens();
    setUser(null);
    setHasToken(false);
    setStatus('anonymous');
    window.dispatchEvent(new Event('balkan-auth-change'));
    window.location.href = '/';
  }, []);

  return { user, status, hasToken, refreshUser: loadUser, logout };
}
