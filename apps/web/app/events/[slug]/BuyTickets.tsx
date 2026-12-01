'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

type TicketType = {
  id: number;
  name: string;
  description?: string | null;
  price: string;
  currency: string;
  available: number;
};

export default function BuyTickets({ eventId, eventSlug }: { eventId: number; eventSlug: string }) {
  const router = useRouter();
  const [types, setTypes] = useState<TicketType[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${API}/events/${eventId}/ticket-types`)
      .then(async response => {
        if (!response.ok) throw new Error('Trenutno nije moguće učitati ulaznice.');
        return response.json();
      })
      .then((data: TicketType[]) => {
        if (active) setTypes(Array.isArray(data) ? data : []);
      })
      .catch((error: Error) => {
        if (active) setMsg(error.message || 'Greška pri učitavanju ulaznica.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [eventId]);

  const buy = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push(`/login?next=${encodeURIComponent(`/events/${eventSlug}#buy`)}`);
      return;
    }
    if (!selected || submitting) return;
    setSubmitting(true);
    setMsg('');
    try {
      const response = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: [{ ticket_type_id: selected, quantity }] }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        router.push(`/checkout?order=${data.id}`);
      } else if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        router.push(`/login?next=${encodeURIComponent(`/events/${eventSlug}#buy`)}`);
      } else {
        setMsg(data.detail || 'Rezervacija nije uspjela. Pokušajte ponovo.');
      }
    } catch {
      setMsg('Greška pri povezivanju. Provjerite internet i pokušajte ponovo.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-zinc-500 text-sm py-4" aria-live="polite">Učitavanje dostupnih ulaznica…</p>;
  if (!types.length) return <p className="text-zinc-500 text-sm py-2">{msg || 'Trenutno nema dostupnih ulaznica.'}</p>;

  return (
    <div className="mt-6 space-y-3">
      {types.map(ticket => (
        <label key={ticket.id} className={`flex items-center justify-between gap-3 p-4 border-2 rounded-2xl cursor-pointer transition ${selected === ticket.id ? 'border-[#8F3D08] bg-orange-50 shadow-sm' : 'border-zinc-200 hover:border-zinc-300'}`}>
          <div className="min-w-0">
            <p className="font-semibold text-[#141210]">{ticket.name}</p>
            {ticket.description && <p className="text-sm text-zinc-500 mt-0.5">{ticket.description}</p>}
            <p className="text-sm text-zinc-500 mt-1">{ticket.available} dostupno</p>
          </div>
          <div className="shrink-0 text-right flex items-center gap-3">
            <p className="font-bold text-lg text-[#141210]">{ticket.price} {ticket.currency}</p>
            <input type="radio" name="ticket" checked={selected === ticket.id} onChange={() => { setSelected(ticket.id); setQuantity(1); }} className="accent-[#8F3D08]" aria-label={`Odaberi ${ticket.name}`} />
          </div>
        </label>
      ))}
      {selected !== null && (() => {
        const chosen = types.find(ticket => ticket.id === selected);
        if (!chosen) return null;
        const max = Math.max(1, Math.min(10, chosen.available));
        return (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <div><p className="font-semibold text-sm text-zinc-900">Količina</p><p className="text-xs text-zinc-500">Najviše {max} ulaznica</p></div>
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Smanji količinu" disabled={quantity <= 1} onClick={() => setQuantity(q => Math.max(1, q - 1))} className="h-9 w-9 rounded-full border bg-white disabled:opacity-40">−</button>
              <strong className="min-w-4 text-center tabular-nums">{quantity}</strong>
              <button type="button" aria-label="Povećaj količinu" disabled={quantity >= max} onClick={() => setQuantity(q => Math.min(max, q + 1))} className="h-9 w-9 rounded-full border bg-white disabled:opacity-40">+</button>
            </div>
            <div className="text-right"><p className="text-xs text-zinc-500">Ukupno</p><strong className="text-[#8F3D08]">{(Number(chosen.price) * quantity).toFixed(2)} {chosen.currency}</strong></div>
          </div>
        );
      })()}
      <button
        type="button"
        onClick={buy}
        disabled={!selected || submitting}
        className="w-full bg-gradient-to-r from-[#8F3D08] to-[#F08C46] disabled:opacity-40 text-white py-3.5 rounded-2xl font-semibold shadow-lg hover:opacity-95 transition"
      >
        {submitting ? 'Kreiram rezervaciju…' : 'Rezerviši ulaznicu'}
      </button>
      <p className="text-xs text-zinc-500">Rezervacija ne znači da je ulaznica kupljena. Nakon kreiranja rezervacije nastavljate na sigurno kartično plaćanje. Ulaznica važi tek nakon potvrde uplate.</p>
      {msg && <p role="alert" className="text-red-600 text-sm">{msg}</p>}
    </div>
  );
}
