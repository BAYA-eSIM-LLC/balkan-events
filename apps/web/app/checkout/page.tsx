'use client';
import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { adminFetch } from '@/lib/admin-api';
import { useLanguage } from '@/components/LanguageProvider';

function CheckoutInner() {
  const { t } = useLanguage();
  const params = useSearchParams();
  const orderId = params.get('order');
  const [orderInfo, setOrderInfo] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    adminFetch(`/payments/status/${orderId}`)
      .then(setOrderInfo)
      .catch((e: any) => setError(e.message || t('loadOrderError')));
  }, [orderId]);

  async function startCheckout() {
    if (!orderId) { setError(t('missingOrderId')); return; }
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch(`/payments/checkout/${orderId}`, { method: 'POST' });
      // Redirect to Stripe Checkout. Frontend does NOT confirm payment.
      if (data.url) window.location.href = data.url;
      else setError(t('stripeNoUrl'));
    } catch (e: any) {
      setError(e.message || t('checkoutSessionError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-2">{t('checkoutTitle')}</h1>
      <p className="text-gray-500 mb-6">{t('checkoutNotice')}</p>
      {error && <div className="bg-red-50 text-red-700 rounded-xl p-3 text-sm mb-4">{error}</div>}
      {orderInfo && (
        <div className="bg-gray-50 rounded-2xl p-6 mb-6 space-y-2">
          <p className="text-sm text-gray-500">{t('reference')}</p>
          <p className="font-semibold">{orderInfo.reference}</p>
          <p className="text-sm text-gray-500 mt-4">{t('status')}</p>
          <p className="font-semibold">{orderInfo.status}</p>
          <p className="text-sm text-gray-500 mt-4">{t('total')}</p>
          <p className="text-2xl font-bold text-violet-600">{orderInfo.total_amount} {orderInfo.currency}</p>
        </div>
      )}
      <button
        onClick={startCheckout}
        disabled={loading || !orderId || orderInfo?.status !== 'reserved'}
        className="w-full bg-violet-600 text-white py-3 rounded-xl font-semibold disabled:opacity-50"
      >
        {loading ? t('redirecting') : t('payByCard')}
      </button>
      <p className="text-xs text-center text-gray-400 mt-4">{t('testCardNotice')}</p>
    </div>
  );
}

function CheckoutLoading() {
  const { t } = useLanguage();
  return <div className="max-w-lg mx-auto px-6 py-16 text-center">{t('loading')}</div>;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutInner />
    </Suspense>
  );
}
