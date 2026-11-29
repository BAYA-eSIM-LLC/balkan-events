'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { authFetch, getAccessToken } from '@/lib/auth';
import { useLanguage } from '@/components/LanguageProvider';

type Account = { full_name?: string | null; first_name?: string | null; email?: string };

export default function HomeAuthButton() {
  const { t } = useLanguage();
  const [user, setUser] = useState<Account | null>(null);

  const loadUser = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      return;
    }
    try {
      const response = await authFetch('/me');
      if (response.ok) setUser(await response.json());
      else setUser(null);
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

  const label = user?.full_name || user?.first_name || user?.email?.split('@')[0];
  return (
    <Link href={user ? '/profile' : '/login'} className="be-c-login">
      {user ? label : t('login')}
    </Link>
  );
}
