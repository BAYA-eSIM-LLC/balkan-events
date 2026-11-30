'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { setTokens } from '@/lib/auth';
import { useLanguage } from '@/components/LanguageProvider';

export default function RegisterPage() {
  const { t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('Lozinka mora imati najmanje 8 znakova.'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, email, password }),
      });
      if (!res.ok) { const data = await res.json().catch(() => ({})); setError(data.detail || 'Registracija nije uspjela. Provjeri podatke.'); setLoading(false); return; }
      const data = await res.json();
      if (!data.access_token) {
        setError('Račun je kreiran, ali prijava nije završena. Prijavi se svojim podacima.');
        setLoading(false);
        return;
      }
      setTokens(data.access_token, data.refresh_token);
      router.push('/profile');
    } catch {
      setError('Greška pri registraciji');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#f2ebe4] px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-black/5 p-8">
        <h1 className="text-3xl font-display font-bold text-center mb-2">{t("registerTitle")}</h1>
        <p className="text-center text-gray-500 text-sm mb-8">{t("createAccount")}</p>
        <form onSubmit={submit} className="space-y-4">
          <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder={t("fullName")} required className="w-full border border-gray-200 rounded-xl px-4 py-3" />
          <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={t("email")} required className="w-full border border-gray-200 rounded-xl px-4 py-3" />
          <input type="password" minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder={t("password")} required className="w-full border border-gray-200 rounded-xl px-4 py-3" />
          {error && <p className="text-red-600 text-sm text-center">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#e98e4f] px-4 py-3 font-bold text-[#191923] transition hover:bg-[#df8042] disabled:opacity-60">{loading ? 'Kreiranje...' : t('createAccountButton')}</button>
        </form>
        <p className="mt-6 text-center text-sm"><Link href="/login" className="text-[#a45c34] hover:underline">{t("alreadyAccount")}</Link></p>
      </div>
    </div>
  );
}
