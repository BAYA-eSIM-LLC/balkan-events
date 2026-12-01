'use client';
import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { adminFetch } from '@/lib/admin-api';

type OrderInfo = {
  id: number;
  reference: string;
  status: string;
  total_amount: string;
  currency: string;
  reserved_until?: string | null;
};

function CheckoutInner() {
  const params = useSearchParams();
  const orderId = params.get('order');
  const returnedFromStripe = params.get('paid') === '1';
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);

  useEffect(() => {
    let active = true;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (!orderId) {
      setError('Nedostaje broj narudžbe.');
      setLoading(false);
      return;
    }

    const loadStatus = async () => {
      try {
        const data: OrderInfo = await adminFetch(`/payments/status/${encodeURIComponent(orderId)}`);
        if (!active) return;
        setOrderInfo(data);
        if (returnedFromStripe && data.status !== 'paid' && attempts < 15) {
          setCheckingPayment(true);
          attempts += 1;
          timer = setTimeout(loadStatus, 2000);
        } else {
          setCheckingPayment(false);
        }
      } catch (e) {
        if (!active) return;
        if (returnedFromStripe && attempts < 15) {
          setCheckingPayment(true);
          attempts += 1;
          timer = setTimeout(loadStatus, 2000);
        } else {
          setCheckingPayment(false);
          setError(e instanceof Error ? e.message : 'Ne mogu učitati rezervaciju.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadStatus();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [orderId, returnedFromStripe]);

  const isReserved = orderInfo?.status === 'reserved';
  const paid = orderInfo?.status === 'paid';

  const startPayment = async () => {
    if (!orderId || paying) return;
    setPaying(true);
    setError(null);
    try {
      const result = await adminFetch(`/payments/checkout/${encodeURIComponent(orderId)}`, { method: 'POST' });
      if (!result?.checkout_url) throw new Error('Stripe nije vratio sigurnu adresu za plaćanje.');
      window.location.assign(result.checkout_url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Plaćanje trenutno nije moguće pokrenuti.');
      setPaying(false);
    }
  };

  return (
    <main className="max-w-lg mx-auto px-5 py-12 sm:py-16">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-bold tracking-[0.18em] uppercase text-[#8F3D08]">BALKAN EVENTS</p>
        <h1 className="text-3xl font-bold text-zinc-950 mt-3 mb-2">Vaša rezervacija</h1>
        <p className="text-sm text-zinc-600 mb-6">
          Pregledajte rezervaciju i nastavite na sigurnu Stripe stranicu za plaćanje. Ulaznice se izdaju tek nakon potvrde uplate.
        </p>

        {loading && <p className="text-sm text-zinc-500 py-4">Učitavanje rezervacije…</p>}
        {error && <div role="alert" className="rounded-xl bg-red-50 text-red-700 p-4 text-sm mb-5">{error}</div>}
        {returnedFromStripe && !paid && (
          <div role="status" aria-live="polite" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 mb-5">
            {checkingPayment
              ? 'Provjeravamo potvrdu uplate. Molimo nemojte zatvarati ovu stranicu.'
              : 'Potvrda uplate još nije stigla. Nemojte ponavljati plaćanje; provjerite status ponovo za nekoliko trenutaka.'}
          </div>
        )}

        {orderInfo && (
          <div className="rounded-2xl bg-zinc-50 p-5 space-y-3 mb-5">
            <div>
              <p className="text-xs text-zinc-500">Broj rezervacije</p>
              <p className="font-semibold text-zinc-950">{orderInfo.reference}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Status</p>
              <p className="font-semibold text-zinc-950">{paid ? 'Plaćeno – ulaznice su spremne' : isReserved ? 'Rezervisano – čeka plaćanje' : orderInfo.status}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Ukupan iznos</p>
              <p className="text-2xl font-bold text-[#8F3D08]">{orderInfo.total_amount} {orderInfo.currency}</p>
            </div>
            {orderInfo.reserved_until && isReserved && (
              <p className="text-xs text-zinc-500">
                Rezervacija važi do {new Date(orderInfo.reserved_until).toLocaleString('bs-BA')}
              </p>
            )}
          </div>
        )}

        {paid && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Uplata je potvrđena. QR ulaznice možete pronaći u rubrici Moje ulaznice.</div>}

        <div className="mt-6 flex flex-col gap-3">
          {isReserved && !returnedFromStripe && <button type="button" onClick={startPayment} disabled={paying} className="w-full rounded-xl bg-[#8F3D08] text-white py-3 font-semibold disabled:opacity-50">
            {paying ? 'Preusmjeravanje na sigurno plaćanje…' : 'Nastavi na plaćanje karticom'}
          </button>}
          <Link href="/search" className="w-full text-center rounded-xl border border-zinc-200 py-3 font-semibold text-zinc-800 hover:bg-zinc-50">
            Povratak na događaje
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="max-w-lg mx-auto px-6 py-16 text-center">Učitavanje…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
