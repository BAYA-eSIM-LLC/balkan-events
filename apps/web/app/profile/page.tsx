'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authFetch, clearTokens, getRefreshToken, getAccessToken, setAdminTokens } from '@/lib/auth';
import { useLanguage } from '@/components/LanguageProvider';

type ProfileData = {
  id: number;
  email: string;
  full_name?: string | null;
  role?: string;
};

type TicketSummary = { id: number; is_used?: boolean; order_status?: string };

export default function Profile() {
  const router = useRouter();
  const { t } = useLanguage();
  const [user, setUser] = useState<ProfileData | null>(null);
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [profileResponse, ticketsResponse] = await Promise.all([
          authFetch('/me'),
          authFetch('/payments/my-tickets'),
        ]);
        if (profileResponse.status === 401) {
          clearTokens();
          router.replace('/login?next=%2Fprofile');
          return;
        }
        if (!profileResponse.ok) throw new Error(t('profileLoadError'));
        const profile = await profileResponse.json();
        const role = String(profile?.role || '').toLowerCase();
        if (role === 'admin' || role === 'superadmin' || role === 'super_admin') {
          const access = getAccessToken();
          if (access) setAdminTokens(access, getRefreshToken() || undefined);
          clearTokens();
          window.location.replace('/admin');
          return;
        }
        const ticketRows = ticketsResponse.ok ? await ticketsResponse.json() : [];
        if (active) {
          setUser(profile);
          setTickets(Array.isArray(ticketRows) ? ticketRows : []);
        }
      } catch {
        if (active) setError(t('profileLoadError'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [router, t]);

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
        // Always clear the local session even if the network is unavailable.
      }
    }
    clearTokens();
    router.replace('/');
    router.refresh();
  }

  async function changePassword() {
    setPwMsg('');
    if (newPw.length < 8) { setPwMsg(t('passwordMinError')); return; }
    setSavingPw(true);
    try {
      const response = await authFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ current_password: curPw, new_password: newPw }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setPwMsg(data.detail || t('passwordChangeFailed')); return; }
      setPwMsg(t('passwordChanged'));
      setCurPw('');
      setNewPw('');
      clearTokens();
      window.setTimeout(() => router.replace('/login'), 900);
    } catch {
      setPwMsg(t('passwordChangeUnavailable'));
    } finally {
      setSavingPw(false);
    }
  }


  if (loading) return <div className="min-h-screen bg-[#f2ebe4] px-5 py-20 text-center text-[#5d5652]">{t("loadingProfile")}</div>;
  if (error || !user) return (
    <div className="min-h-screen bg-[#f2ebe4] px-5 py-20 text-center">
      <p className="text-[#5d5652]">{error || t('profileLoginRequired')}</p>
      <Link href="/login?next=%2Fprofile" className="mt-5 inline-flex rounded-full bg-[#e98e4f] px-7 py-3 font-bold text-[#191923]">{t("signIn")}</Link>
    </div>
  );

  const validCount = tickets.filter(t => t.order_status === 'paid' && !t.is_used).length;
  const usedCount = tickets.filter(t => t.is_used).length;

  return (
    <div className="min-h-screen bg-[#f2ebe4] pb-10 text-[#191923]">
      <section className="bg-[#f8e9dd] border-b border-[#eadfd6] px-5 py-10 text-[#191923]">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-black tracking-[.2em] text-[#b95a3d]">{t('accountLabel')}</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">{t('myProfile')}</h1>
          <p className="mt-2 text-base text-[#77716f]">{user.email}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-[#d8b7a5] bg-white px-6 py-3 text-sm font-extrabold text-[#9b432d] transition hover:bg-[#fff7f1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9b432d]"
          >
            Odjava
          </button>
        </div>
      </section>

      <main className="mx-auto max-w-3xl space-y-4 px-5 py-7">
        <section className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
          <p className="text-sm text-[#77716f]">{t('fullNameLabel')}</p>
          <p className="mt-1 text-xl font-semibold">{user.full_name || t('notProvided')}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><p className="text-sm text-[#77716f]">{t("email")}</p><p className="mt-1 break-all font-medium">{user.email}</p></div>
            <div><p className="text-sm text-[#77716f]">{t('accountType')}</p><p className="mt-1 font-medium">{user.role === 'admin' || user.role === 'superadmin' ? t('administrator') : t('userRole')}</p></div>
          </div>
        </section>

        <Link href="/my-tickets" className="block rounded-3xl border border-black/5 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xl font-bold">{t('myTickets')}</p>
              <p className="mt-1 text-sm text-[#77716f]">{t('orderTicketQr')}</p>
            </div>
            <span className="text-2xl" aria-hidden="true">→</span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#f7f2ed] p-4"><p className="text-2xl font-black">{tickets.length}</p><p className="text-xs text-[#77716f]">{t('totalTickets')}</p></div>
            <div className="rounded-2xl bg-[#f7f2ed] p-4"><p className="text-2xl font-black">{validCount}</p><p className="text-xs text-[#77716f]">{t('validTickets')}</p></div>
          </div>
          <p className="mt-3 text-xs text-[#77716f]">{t('usedTickets')}: {usedCount}</p>
        </Link>

        <section className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">{t('changePassword')}</h2>
          <div className="mt-4 space-y-3">
            <input type="password" autoComplete="current-password" value={curPw} onChange={e => setCurPw(e.target.value)} placeholder={t('currentPassword')} className="w-full rounded-xl border border-[#ded6cf] px-4 py-3 outline-none focus:border-[#e98e4f]" />
            <input type="password" autoComplete="new-password" minLength={8} value={newPw} onChange={e => setNewPw(e.target.value)} placeholder={t('newPassword')} className="w-full rounded-xl border border-[#ded6cf] px-4 py-3 outline-none focus:border-[#e98e4f]" />
            <button onClick={changePassword} disabled={savingPw || !curPw || !newPw} className="rounded-full bg-[#e98e4f] px-6 py-3 font-bold text-[#191923] disabled:opacity-50">{savingPw ? t('saving') : t('changePasswordButton')}</button>
            {pwMsg && <p role="status" className="text-sm text-[#5d5652]">{pwMsg}</p>}
          </div>
        </section>

        <div className="px-1 pt-2">
          <Link href="/search" className="font-semibold text-[#8c4b2b]">{t('findEvents')}</Link>
        </div>
      </main>
    </div>
  );
}
