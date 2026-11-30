'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAccessToken, setTokens } from '@/lib/auth';
import { useLanguage } from '@/components/LanguageProvider';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function Login() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [err, setErr] = useState('');

  function isAdminDestination() {
    const next = new URLSearchParams(window.location.search).get('next') || '';
    return next === '/admin' || next.startsWith('/admin/');
  }

  useEffect(() => {
    if (isAdminDestination()) {
      const next = new URLSearchParams(window.location.search).get('next') || '/admin';
      window.location.replace('/admin/login?next=' + encodeURIComponent(next));
      return;
    }
    if (getAccessToken()) window.location.href = '/profile';
  }, []);

  function finish(token: string, refresh?: string) {
    let role = '';
    try {
      const payload = token.split('.')[1];
      role = String(JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).role || '').toLowerCase();
    } catch {}
    if (role === 'admin' || role === 'superadmin' || role === 'super_admin') {
      setErr('Ovo je administratorski račun. Koristi odvojenu Admin prijavu ispod.');
      return;
    }
    if (refresh) setTokens(token, refresh);
    else localStorage.setItem('token', token);
    const next = new URLSearchParams(window.location.search).get('next');
    if (next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\\\') && !next.startsWith('/admin')) {
      window.location.href = next;
      return;
    }
    window.location.href = '/profile';
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) { const d = await res.json().catch(() => ({})); setErr(d.detail || 'Prijava nije uspjela. Provjeri podatke.'); return; }
      const data = await res.json();
      if (data.mfa_required && data.mfa_token) {
        setMfaToken(data.mfa_token);
        return;
      }
      finish(data.access_token, data.refresh_token);
    } catch { setErr('Trenutno nije moguće povezati se sa serverom. Pokušaj ponovo.'); }
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    try {
      const res = await fetch(`${API}/auth/mfa/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mfa_token: mfaToken, code }),
      });
      if (!res.ok) { setErr('Kod nije ispravan ili je istekao.'); return; }
      const data = await res.json();
      finish(data.access_token, data.refresh_token);
    } catch { setErr('Trenutno nije moguće povezati se sa serverom. Pokušaj ponovo.'); }
  }

  return (
    <div className="min-h-screen bg-[#f2ebe4] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl">
        <h1 className="text-2xl font-display font-extrabold text-[#0d0b1f]">{mfaToken ? 'MFA potvrda' : t('loginTitle')}</h1>
        <p className="text-gray-500 text-sm mt-1">{mfaToken ? 'Unesi TOTP ili recovery kod' : t('welcomeBack')}</p>
        {!mfaToken ? (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <input type="email" required placeholder={t("email")} value={email} onChange={e => setEmail(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#e98e4f] outline-none" />
            <input type="password" required placeholder={t("password")} value={password} onChange={e => setPassword(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#e98e4f] outline-none" />
            {err && <p className="text-red-500 text-sm">{err}</p>}
            <button type="submit" className="w-full bg-[#e98e4f] hover:bg-[#df8042] text-white py-3 rounded-xl font-medium transition">{t("signIn")}</button>
          </form>
        ) : (
          <form onSubmit={confirm} className="mt-6 space-y-4">
            <input required placeholder="Kod" value={code} onChange={e => setCode(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#e98e4f] outline-none" />
            {err && <p className="text-red-500 text-sm">{err}</p>}
            <button type="submit" className="w-full bg-[#e98e4f] hover:bg-[#df8042] text-[#191923] py-3 rounded-xl font-medium transition">Potvrdi</button>
          </form>
        )}
        <p className="text-center text-sm text-gray-500 mt-6">
          {t("noAccount")} <Link href="/register" className="text-[#a45c34] font-medium">{t("register")}</Link>
          <span className="mx-2">·</span><Link href="/admin/login" className="font-semibold text-[#6d3df5]">Admin portal</Link>
        </p>
      </div>
    </div>
  );
}
