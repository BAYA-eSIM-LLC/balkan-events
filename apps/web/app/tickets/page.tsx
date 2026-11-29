'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';

export default function Tickets() {
  const { t } = useLanguage();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState(false);
  const [loggedIn, setLoggedIn] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setLoggedIn(false); setLoading(false); return; }
    fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/me/tickets`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(r => {
      if (r.status === 404) { setMissing(true); return []; }
      if (!r.ok) throw new Error('tickets');
      return r.json();
    }).then(d => setTickets(Array.isArray(d) ? d : d.results || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#f6f5fb]">
      <div className="bg-[#0d0b1f] text-white py-12">
        <div className="max-w-4xl mx-auto px-5">
          <h1 className="text-3xl font-display font-semibold">{t('myTickets')}</h1>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-5 py-8">
        {loading && <p>{t('loading')}</p>}
        {!loading && !loggedIn && (
          <div className="text-center py-12">
            <p className="text-gray-600">{t('loginToViewTickets')}</p>
            <Link href="/login" className="mt-4 inline-block text-[#6d3df5]">{t('loginTitle')}</Link>
          </div>
        )}
        {missing && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-900">
            <p className="font-medium">{t('ticketsLoadError')}</p>
            <p className="text-sm mt-1">Endpoint /me/tickets nije deployan. QR kodovi će se prikazati kada backend bude aktivan.</p>
          </div>
        )}
        {error && <p className="text-red-600">{t('ticketsLoadError')}</p>}
        {!loading && loggedIn && !missing && !error && tickets.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">{t('noPurchasedTickets')}</p>
            <Link href="/search" className="mt-4 inline-block text-[#6d3df5]">{t('findEvents')}</Link>
          </div>
        )}
        <div className="space-y-4">
          {tickets.map((ticket: any) => (
            <div key={ticket.id} className="bg-white rounded-2xl p-6 shadow-sm border border-black/5">
              <h3 className="font-semibold">{ticket.event_title || ticket.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{ticket.status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
