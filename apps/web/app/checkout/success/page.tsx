'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

function SuccessInner() {
  const { t } = useLanguage();
  const params = useSearchParams();
  const sessionId = params.get('session_id');
  const orderId = params.get('order');
  const [status, setStatus] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setError(t('missingSession'));
      setLoading(false);
      return;
    }
    let attempts = 0;
    const poll = async () => {
      try {
        const res = await fetch(`${API}/payments/status/session/${sessionId}`, { credentials: 'omit' });
        if (!res.ok) {
          const text = await res.text();
          if (res.status === 401) {
            setError(t('sessionExpired'));
          } else {
            setError(`HTTP ${res.status}: ${text.slice(0, 120)}`);
          }
          setLoading(false);
          return;
        }
        const s = await res.json();
        setStatus(s);
        setError(null);
        if (s.status === 'paid' || s.status === 'payment_late') {
          setLoading(false);
          return;
        }
        if (attempts++ < 15) setTimeout(poll, 2000);
        else setLoading(false);
      } catch (e: any) {
        setError(e.message);
        setLoading(false);
      }
    };
    poll();
  }, [sessionId, t]);

  return (
    <div className="max-w-lg mx-auto px-6 py-16 text-center">
      <h1 className="text-3xl font-bold mb-4">{t('paymentThanks')}</h1>
      {loading && <p className="text-gray-500" >{t('checkingPayment')}</p>}
      {error && <p className="text-red-600 mb-4">{error}</p>}
      {status && (
        <div className="bg-gray-50 rounded-2xl p-6 mb-6 text-left">
          <p className="text-sm text-gray-500" >{t('reference')}</p>
          <p className="font-semibold">{status.reference}</p>
          <p className="text-sm text-gray-500 mt-4" >{t('status')}</p>
          <p className="text-xl font-bold text-violet-600">{status.status}</p>
          <p className="text-sm text-gray-500 mt-4" >{t('amountLabel')}</p>
          <p>{status.total_amount} {status.currency}</p>
          {status.status === 'paid' && (
            <p className="text-green-600 mt-4 text-sm" >{t('paymentConfirmed')}</p>
          )}
        </div>
      )}
      <p className="text-sm text-gray-500 mb-6" >{t('webhookTicketNotice')}</p>
      <Link href="/my-tickets" className="inline-block bg-violet-600 text-white px-6 py-3 rounded-xl" >{t('myTickets')}</Link>
    </div>
  );
}

function SuccessLoading() { const { t } = useLanguage(); return <div className="text-center py-16">{t('loading')}</div>; }

export default function SuccessPage() {
  return (
    <Suspense fallback={<SuccessLoading />}>
      <SuccessInner />
    </Suspense>
  );
}
