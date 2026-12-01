'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-api';
import { T } from '@/lib/i18n';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

function TicketCard({ t, token }: { t: any; token: string }) {
  const [full, setFull] = useState(false);
  const status = t.order_status === 'paid' && !t.is_used ? 'VAŽEĆA' : t.is_used ? 'ISKORIŠTENA' : t.order_status?.toUpperCase();
  const qrUrl = t.qr_png;
  const ticketUrl = `https://balkanevents.org/ticket/${t.code}`;
  const shareText = `🎫 Ulaznica: ${t.event_title}\n📅 ${t.start_at ? new Date(t.start_at).toLocaleDateString('hr') : ''}\n📍 ${t.venue_name || t.city}\n\nPrikaži QR kod na ulazu:\n${ticketUrl}`;
  
  return (
    <>
      <article className="text-white bg-gradient-to-b from-[#2D3031] to-[#141210] border border-white/10 rounded-3xl overflow-hidden shadow-xl">
        {t.event_image && <img src={t.event_image} alt="" className="w-full h-40 object-cover" />}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[#F08C46] text-xs tracking-widest"><T k="tickets"/></p>
              <h2 className="text-xl font-bold mt-1">{t.event_title}</h2>
            </div>
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-300">{status}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-zinc-300">
            <div><span className="text-zinc-500"><T k="date"/></span><p>{t.start_at ? new Date(t.start_at).toLocaleString('bs-BA') : '—'}</p></div>
            <div><span className="text-zinc-500"><T k="location"/></span><p>{t.venue_name || t.city || '—'}</p></div>
            <div><span className="text-zinc-500"><T k="type"/></span><p>{t.ticket_type}</p></div>
            <div><span className="text-zinc-500"><T k="number"/></span><p className="font-mono text-xs">{t.code}</p></div>
            <div><span className="text-zinc-500"><T k="order"/></span><p>{t.reference}</p></div>
            <div><span className="text-zinc-500"><T k="amount"/></span><p>{t.total_amount} {t.currency}</p></div>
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
            <a href={`${API}/tickets/${t.id}/pdf`} className="flex-1 bg-[#8F3D08] hover:bg-[#A85A32] text-center rounded-xl py-2 text-sm">PDF</a>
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
  const [walletStatus, setWalletStatus] = useState<any>(null);
  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || '/api') + '/wallets/status').then(r => r.json()).then(setWalletStatus).catch(() => {});
  }, []);
  const [tickets, setTickets] = useState<any[]>([]);
  const [needLogin, setNeedLogin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [token, setToken] = useState('');

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    const t = localStorage.getItem('token') || '';
    setToken(t);
    setError('');
    setLoading(true);
    if (!t) { setNeedLogin(true); setLoading(false); window.clearTimeout(timeout); return; }
    setNeedLogin(false);
    adminFetch('/payments/my-tickets', { signal: controller.signal })
      .then(data => {
        if (!active) return;
        if (!Array.isArray(data)) throw new Error('Server je vratio neočekivan odgovor za ulaznice.');
        setTickets(data);
      })
      .catch(e => {
        if (!active) return;
        if (e?.name === 'AbortError') setError('Server ne odgovara. Pokušaj ponovo za nekoliko trenutaka.');
        else if (String(e.message).includes('401') || String(e.message).includes('Invalid token') || String(e.message).includes('Sesija istekla')) {
          setNeedLogin(true);
        } else setError(e?.message || 'Ulaznice trenutno nije moguće učitati.');
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (active) setLoading(false);
      });
    return () => { active = false; window.clearTimeout(timeout); controller.abort(); };
  }, [reloadKey]);

  if (needLogin) {
    return (
      <div className="min-h-screen bg-[#F2EBE4] text-[#211B17] p-6 flex items-center justify-center">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold mb-3"><T k="myTickets"/></h1>
          <p className="text-zinc-400 mb-6">Prijavite se da vidite svoje ulaznice.</p>
          <Link href="/login?next=/my-tickets" className="inline-block bg-[#8F3D08] text-white px-6 py-3 rounded-xl font-semibold"><T k="signIn"/></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2EBE4] text-[#211B17] px-4 py-8">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold mb-6">Moje ulaznice</h1>
        {loading && <p className="text-zinc-400"><T k="loading"/>...</p>}
        {!loading && error && <div role="alert" className="rounded-2xl border border-amber-300/40 bg-amber-100/10 p-5 text-amber-100"><p>{error}</p><button onClick={() => setReloadKey(v => v + 1)} className="mt-4 rounded-xl bg-[#F08C46] px-5 py-3 font-semibold text-[#141210]">Try again</button></div>}
        {!loading && !error && <div className="space-y-6">
          {tickets.map(t => <TicketCard key={t.id} t={t} token={token} />)}
          {tickets.length === 0 && <p className="rounded-2xl bg-white/10 p-5 text-zinc-300">Još nema kupljenih ulaznica na ovom računu.</p>}
        </div>}
      </div>
    </div>
  );
}
