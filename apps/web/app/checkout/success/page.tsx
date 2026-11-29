'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
const API=process.env.NEXT_PUBLIC_API_URL||'/api';
function SuccessInner(){
  const params=useSearchParams();
  const sessionId=params.get('session_id');
  const [status,setStatus]=useState<any>(null);
  const [error,setError]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    if(!sessionId){setError('Nedostaje identifikator Stripe sesije. Provjerite status narudžbe u svojim ulaznicama.');setLoading(false);return;}
    let attempts=0;
    let timer:ReturnType<typeof setTimeout>|undefined;
    let active=true;
    const poll=async()=>{
      try{
        const res=await fetch(API+'/payments/status/session/'+sessionId,{credentials:'omit'});
        if(!res.ok){const body=await res.text();throw new Error(res.status===401?'Sesija je istekla. Prijavite se ponovo.':'Ne možemo provjeriti status narudžbe (HTTP '+res.status+'). '+body.slice(0,80));}
        const result=await res.json();
        if(!active)return;
        setStatus(result);setError(null);
        if(result.status==='paid'||result.status==='payment_late'||attempts++>=15){setLoading(false);return;}
        timer=setTimeout(poll,2000);
      }catch(e:any){if(!active)return;setError(e.message||'Greška pri provjeri plaćanja.');setLoading(false);}
    };
    void poll();
    return ()=>{active=false;if(timer)clearTimeout(timer);};
  },[sessionId]);
  const paid=status?.status==='paid';
  const late=status?.status==='payment_late';
  return (
    <main className="be-c-commerce-page"><div className="be-c-commerce-wrap be-c-success-wrap">
      <div className={'be-c-success-symbol '+(paid?'is-paid':late?'is-late':'')} aria-hidden="true">{paid?'✓':late?'!':'…'}</div>
      <span className="be-c-eyebrow">BALKAN EVENTS · STATUS NARUDŽBE</span>
      <h1>{paid?'Kupovina je potvrđena':late?'Potrebna je provjera narudžbe':loading?'Potvrđujemo vašu kupovinu':'Status kupovine'}</h1>
      <p className="be-c-success-intro">{paid?'Hvala vam. Vaše digitalne ulaznice su spremne.':late?'Plaćanje je evidentirano nakon isteka rezervacije. Obratite se podršci prije ponovnog pokušaja.':'Provjeravamo potvrdu plaćanja direktno sa Stripea. Nemojte ponavljati kupovinu dok se status ne potvrdi.'}</p>
      {loading&&<p className="be-c-commerce-loading" aria-live="polite">Provjera statusa u toku…</p>}
      {error&&<div className="be-c-commerce-error" role="alert">{error}</div>}
      {status&&<section className="be-c-success-details">
        <div className="be-c-commerce-row"><span>Referenca</span><strong>{status.reference}</strong></div>
        <div className="be-c-commerce-row"><span>Status</span><strong className={paid?'be-c-paid-text':''}>{status.status}</strong></div>
        <div className="be-c-commerce-total"><span>Iznos</span><strong>{new Intl.NumberFormat('bs-BA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(status.total_amount)||0)} {status.currency}</strong></div>
      </section>}
      {paid&&<p className="be-c-paid-message">Plaćanje je potvrđeno. Ulaznice su izdate.</p>}
      <div className="be-c-success-actions"><Link href="/my-tickets" className="be-c-commerce-pay">Moje ulaznice <span>→</span></Link><Link href="/search" className="be-c-success-secondary">Otkrij još događaja</Link></div>
      <p className="be-c-commerce-footnote">Ulaznice se izdaju isključivo nakon potvrde plaćanja putem webhooka.</p>
    </div></main>
  );
}
export default function SuccessPage(){return <Suspense fallback={<main className="be-c-commerce-page"><p className="be-c-commerce-loading">Učitavanje statusa…</p></main>}><SuccessInner/></Suspense>;}
