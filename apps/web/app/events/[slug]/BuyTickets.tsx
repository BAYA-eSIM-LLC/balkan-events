'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageProvider';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function BuyTickets({ eventId }: { eventId: number }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [types, setTypes] = useState<any[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch(`${API}/events/${eventId}/ticket-types`).then(r => r.json()).then(setTypes).catch(() => setTypes([]));
  }, [eventId]);

  const buy = async () => {
    const token = localStorage.getItem('token');
    if (!token) { router.push(`/login?next=/events/${eventId}`); return; }
    if (!selected) return;
    try {
      const r = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: [{ ticket_type_id: selected, quantity: 1 }] }),
      });
      const d = await r.json();
      if (r.ok) {
        router.push(`/checkout?order=${d.id}`);
      } else if (r.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        router.push(`/login?next=/events/${eventId}`);
      } else {
        setMsg(d.detail || t('error'));
      }
    } catch { setMsg(t('orderCreateError')); }
  };

  if (!types.length) return <p className="text-gray-500 text-sm">{t('noTickets')}</p>;

  return (
    <div className="mt-6 space-y-3">
      {types.map(type => (
        <label key={type.id} className={`flex items-center justify-between p-4 border-2 rounded-2xl cursor-pointer transition ${selected === type.id ? 'border-[#7C3AED] bg-purple-50 shadow-sm' : 'border-zinc-200 hover:border-zinc-300'}`}>
          <div>
            <p className="font-semibold text-[#0d0b1f]">{type.name}</p>
            <p className="text-sm text-zinc-500 mt-0.5">{type.available} {t('available')}</p>
          </div>
          <div className="text-right flex items-center gap-3">
            <p className="font-bold text-lg text-[#0d0b1f]">{type.price} {type.currency}</p>
            <input type="radio" name="ticket" checked={selected === type.id} onChange={() => setSelected(type.id)} className="accent-[#7C3AED]" />
          </div>
        </label>
      ))}
      <button onClick={buy} disabled={!selected} className="w-full bg-gradient-to-r from-[#7C3AED] to-[#A020F0] disabled:opacity-40 text-white py-3.5 rounded-2xl font-semibold shadow-lg shadow-purple-500/25 hover:opacity-95 transition">
        {t('buyTicket')}
      </button>
      {msg && <p className="text-red-500 text-sm">{msg}</p>}
    </div>
  );
}
