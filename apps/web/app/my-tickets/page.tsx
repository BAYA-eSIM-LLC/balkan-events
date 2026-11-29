'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { authFetch, clearTokens } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

function TicketCard({ t, token }: { t: any; token: string }) {
  const [full, setFull] = useState(false);
  const status = t.order_status === 'paid' && !t.is_used ? 'VAŽEĆA' : t.is_used ? 'ISKORIŠTENA' : t.order_status?.toUpperCase();
  const qrUrl = t.qr_png;
  const ticketUrl = `https://balkanevents.org/ticket/${t.code}`;
  const shareText = `🎫 Ulaznica: ${t.event_title}\n📅 ${t.start_at ? new Date(t.start_at).toLocaleDateString('hr') : ''}\n📍 ${t.venue_name || t.city}\n\nPrikaži QR kod na ulazu:\n${ticketUrl}`;
  
  return (
    <>
      <article className="bg-gradient-to-b from-[#1a1230] to-[#0d0b1f] border border-white/10 rounded-3xl overflow-hidden shadow-xl">
        {t.event_image && <img src={t.event_image} alt="" className="w-full h-40 object-cover" />}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[#d4af77] text-xs tracking-widest">ULAZNICA</p>
              <h2 className="text-xl font-bold mt-1">{t.event_title}</h2>
            </div>
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-300">{status}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-zinc-300">
            <div><span className="text-zinc-500">Datum</span><p>{t.start_at ? new Date(t.start_at).toLocaleString('bs-BA') : '—'}</p></div>
            <div><span className="text-zinc-500">Lokacija</span><p>{t.venue_name || t.city || '—'}</p></div>
            <div><span className="text-zinc-500">Tip</span><p>{t.ticket_type}</p></div>
            <div><span className="text-zinc-500">Broj</span><p className="font-mono text-xs">{t.code}</p></div>
            <div><span className="text-zinc-500">Narudžba</span><p>{t.reference}</p></div>
            <div><span className="text-zinc-500">Iznos</span><p>{t.total_amount} {t.currency}</p></div>
          </div>
          <div className="mt-4 bg-white rounded-2xl p-4 flex justify-center">
            <img src={qrUrl} alt="QR" className="w-48 h-48" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" className="flex-1 bg-green-600 text-center rounded-xl py-2 text-sm text-white">WhatsApp</a>
            <a href={`https://t.me/share/url?url=${encodeURIComponent(ticketUrl)}&text=${encodeURIComponent(t.event_title)}`} target="_blank" className="flex-1 bg-blue-500 text-center rounded-xl py-2 text-sm text-white">Telegram</a>
            <a href={`mailto:?subject=${encodeURIComponent('Ulaznica: ' + t.event_title)}&body=${encodeURIComponent(shareText)}`} className="flex-1 bg-zinc-600 text-center rounded-xl py-2 text-sm text-white">Email</a>
          </div>
          <div className="mt-2 flex gap-2">
            <button onClick={() => setFull(true)} className="flex-1 bg-white/10 hover:bg-white/15 rounded-xl py-2 text-sm">Puni ekran</button>
            <a href={`${API}/tickets/${t.id}/pdf`} className="flex-1 bg-violet-600 hover:bg-violet-500 text-center rounded-xl py-2 text-sm">PDF</a>
          </div>
        </div>
      </article>
      {full && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-4" onClick={() => setFull(false)}>
          <img src={qrUrl} alt="QR" className="w-72 h-72 bg-white rounded-2xl p-4" />
          <p className="mt-4 text-white text-sm">{t.event_title} · {t.code}</p>
          <button className="mt-4 text-zinc-400 text-sm">Zatvori</button>
        </div>
      )}
    </>
  );
}

export default function MyTickets() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [needLogin, setNeedLogin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = localStorage.getItem('token') || '';
    if (!t) { setNeedLogin(true); setLoading(false); return; }
    authFetch('/payments/my-tickets')
      .then(async response => {
        if (response.status === 401) { clearTokens(); setNeedLogin(true); return []; }
        if (!response.ok) throw new Error('Ulaznice trenutno nije moguće učitati.');
        return response.json();
      })
      .then(data => { if (Array.isArray(data)) setTickets(data); })
      .catch(e => setError(e instanceof Error ? e.message : 'Greška pri učitavanju ulaznica.'))
      .finally(() => setLoading(false));
  }, []);

  if (needLogin) {
    return (
      <div className="min-h-screen bg-[#0b0b1f] text-white p-6 flex items-center justify-center">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold mb-3">Moje ulaznice</h1>
          <p className="text-zinc-400 mb-6">Prijavite se da vidite svoje ulaznice.</p>
          <Link href="/login?next=/my-tickets" className="inline-block bg-violet-600 text-white px-6 py-3 rounded-xl font-semibold">Prijavi se</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07071a] text-white px-4 py-8">
      <div className="max-w-lg mx-auto">
        <div className="mb-6 flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">Moje ulaznice</h1><Link href="/profile" className="text-sm text-violet-300">Moj profil</Link></div>
        {loading && <p className="text-zinc-400">Učitavanje...</p>}
        {error && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200">{error}</p>}
        <div className="space-y-6">
          {tickets.map(t => <TicketCard key={t.id} t={t} token="" />)}
          {!loading && !error && tickets.length === 0 && <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center"><p className="text-zinc-200">Još nemaš kupljenih ulaznica.</p><Link href="/search" className="mt-4 inline-block rounded-full bg-[#e98e4f] px-5 py-3 font-bold text-[#191923]">Pronađi događaje</Link></div>}
        </div>
      </div>
    </div>
  );
}
