'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { T, useI18n } from '@/lib/i18n';

type WalletPayload = {
  status?: string;
  wallet_status?: string;
  active?: boolean;
  enabled?: boolean;
  balance?: number | string;
  available_balance?: number | string;
  currency?: string;
  transactions?: Array<{
    id?: string | number;
    description?: string;
    type?: string;
    amount?: number | string;
    currency?: string;
    created_at?: string;
    status?: string;
  }>;
};

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

function money(value: unknown, currency?: string, language: string = 'BS') {
  if (value === null || value === undefined || value === '') return null;
  const amount = Number(value);
  if (!Number.isFinite(amount)) return null;
  return new Intl.NumberFormat(language === 'ENG' ? 'en-GB' : language === 'MKD' ? 'mk-MK' : language === 'SLO' ? 'sl-SI' : language === 'HR' ? 'hr-HR' : language === 'SRB' ? 'sr-Latn-RS' : 'bs-BA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount) + (currency ? ` ${currency}` : '');
}

export default function WalletPage() {
  const { language } = useI18n();
  const [data, setData] = useState<WalletPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/wallets/status`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async response => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then((payload: WalletPayload) => {
        if (payload && typeof payload === 'object') setData(payload);
        else setUnavailable(true);
      })
      .catch(error => {
        if (error?.name !== 'AbortError') setUnavailable(true);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const balance = useMemo(() => {
    if (!data) return null;
    return money(data.available_balance ?? data.balance, data.currency, language);
  }, [data, language]);

  const active = data?.active === true || data?.enabled === true ||
    ['active', 'enabled', 'available'].includes(String(data?.status ?? data?.wallet_status ?? '').toLowerCase());

  return (
    <section className="min-h-[calc(100vh-70px)] bg-[#FAF7F2] px-4 py-8 text-[#211B17]">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#8F3D08]">← <T k="home"/></Link>
        <div className="mb-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#A45A2A]">BALKAN EVENTS</p>
          <h1 className="mt-2 text-3xl font-bold"><T k="wallet"/></h1>
          <p className="mt-2 text-base text-[#70645C]"><T k="walletIntro"/></p>
        </div>

        <div className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#8F3D08] to-[#B9682E] p-6 text-white shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-white/80"><T k="walletName"/></span>
            <span className="rounded-full border border-white/30 px-3 py-1 text-xs"><T k="walletLabel"/></span>
          </div>
          <p className="mt-8 text-sm text-white/75"><T k="availableBalance"/></p>
          {loading ? (
            <p className="mt-2 text-2xl font-bold"><T k="loading"/>…</p>
          ) : balance ? (
            <p className="mt-2 text-3xl font-bold">{balance}</p>
          ) : (
            <p className="mt-2 text-lg font-semibold"><T k="balanceUnavailable"/></p>
          )}
          <p className="mt-3 text-xs text-white/70">
            {loading ? 'Provjeravamo status novčanika.' : active ? 'Status novčanika: aktivan' : 'Prikazujemo samo podatke koje potvrdi sistem.'}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link href="/my-tickets" className="rounded-2xl border border-[#E8DED5] bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
            <span className="text-2xl" aria-hidden="true">🎟️</span>
            <strong className="mt-3 block"><T k="myTickets"/></strong>
            <span className="mt-1 block text-sm text-[#70645C]"><T k="purchasedTickets"/></span>
          </Link>
          <Link href="/support" className="rounded-2xl border border-[#E8DED5] bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
            <span className="text-2xl" aria-hidden="true">↗</span>
            <strong className="mt-3 block"><T k="support"/></strong>
            <span className="mt-1 block text-sm text-[#70645C]"><T k="walletHelp"/></span>
          </Link>
        </div>

        <div className="mt-5 rounded-2xl border border-[#E8DED5] bg-white p-5">
          <h2 className="text-lg font-bold"><T k="transactions"/></h2>
          {loading && <p className="mt-3 text-sm text-[#70645C]">Učitavanje podataka…</p>}
          {!loading && data?.transactions?.length ? (
            <ul className="mt-3 divide-y divide-[#EEE7E1]">
              {data.transactions.map((tx, index) => (
                <li key={tx.id ?? index} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{tx.description || tx.type || 'Transakcija'}</p>
                    <p className="text-xs text-[#81756D]">{tx.created_at ? new Date(tx.created_at).toLocaleString('bs-BA') : tx.status || '—'}</p>
                  </div>
                  <strong className="whitespace-nowrap">{money(tx.amount, tx.currency || data.currency, language) || '—'}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm leading-6 text-[#70645C]">
              {unavailable
                ? 'Podaci o novčaniku trenutno nisu dostupni. Plaćanje ulaznica i postojeći način kupovine ostaju nepromijenjeni.'
                : 'Historija transakcija će se prikazati kada je novčanik dostavi. Ne prikazujemo procijenjene iznose.'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
