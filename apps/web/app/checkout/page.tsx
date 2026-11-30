'use client';
import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { authFetch } from '@/lib/auth';
import Link from 'next/link';
function CheckoutInner() {
  const params=useSearchParams();
  const orderId=params.get('order');
  const [orderInfo,setOrderInfo]=useState<any>(null);
  const [error,setError]=useState<string|null>(null);
  const [loading,setLoading]=useState(false);
  useEffect(()=>{
    if(!orderId)return;
    authFetch('/payments/status/'+orderId)
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.detail || 'Ne mogu učitati narudžbu');
        setOrderInfo(data);
      })
      .catch((e:any)=>setError(e.message||'Ne mogu učitati narudžbu'));
  },[orderId]);
  async function startCheckout(){
    if(!orderId){setError('Nedostaje ID narudžbe');return;}
    setLoading(true);setError(null);
    try{
      const response=await authFetch('/payments/checkout/'+orderId,{method:'POST'});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(data.detail || 'Nije moguće pokrenuti sigurno plaćanje.');
      if(data.url)window.location.href=data.url;
      else setError('Stripe nije vratio URL za plaćanje.');
    }catch(e:any){setError(e.message||'Greška pri kreiranju Checkout sesije.');}
    finally{setLoading(false);}
  }
  return (
    <main className="be-c-commerce-page"><div className="be-c-commerce-wrap">
      <Link href="/search" className="be-c-commerce-back">← Nazad na događaje</Link>
      <div className="be-c-commerce-heading"><span className="be-c-eyebrow">BALKAN EVENTS · SIGURNA NARUDŽBA</span><h1>Pregled narudžbe</h1><p>Još jedan korak do vašeg sljedećeg doživljaja.</p></div>
      <div className="be-c-commerce-card">
        <div className="be-c-commerce-card-head"><span>Sažetak kupovine</span><span className="be-c-secure-mark">⌑ Sigurna naplata</span></div>
        {error&&<div className="be-c-commerce-error" role="alert">{error}</div>}
        {!orderInfo&&!error&&<p className="be-c-commerce-loading">Učitavamo podatke narudžbe…</p>}
        {orderInfo&&<>
          <div className="be-c-commerce-row"><span>Referenca narudžbe</span><strong>{orderInfo.reference}</strong></div>
          <div className="be-c-commerce-row"><span>Status</span><strong className="be-c-commerce-status">{orderInfo.status}</strong></div>
          <div className="be-c-commerce-total"><span>Ukupno za plaćanje</span><strong>{new Intl.NumberFormat('bs-BA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(orderInfo.total_amount)||0)} {orderInfo.currency}</strong></div>
        </>}
        <div className="be-c-test-notice"><strong><span aria-hidden="true">ⓘ</span> Testno okruženje</strong><p>Ovo je Stripe TEST MODE. Neće biti izvršena stvarna naplata. Testne kartice služe samo za provjeru procesa kupovine.</p></div>
        <button className="be-c-commerce-pay" onClick={startCheckout} disabled={loading||!orderId||orderInfo?.status!=='reserved'}>{loading?'Preusmjeravanje na Stripe…':'Nastavi na sigurno plaćanje'} <span aria-hidden="true">→</span></button>
        <p className="be-c-commerce-footnote">Plaćanje potvrđuje Stripe webhook. Ulaznice se izdaju tek nakon potvrde.</p>
      </div>
      <div className="be-c-commerce-trust"><span>Zaštićena Stripe naplata</span><span>·</span><span>Digitalne ulaznice</span><span>·</span><span>Podrška kupcima</span></div>
    </div></main>
  );
}
export default function CheckoutPage(){return <Suspense fallback={<main className="be-c-commerce-page"><p className="be-c-commerce-loading">Učitavanje narudžbe…</p></main>}><CheckoutInner/></Suspense>;}
