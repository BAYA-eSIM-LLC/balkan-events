'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authFetch, getAccessToken } from '@/lib/auth';
const API=process.env.NEXT_PUBLIC_API_URL||'/api';

function SuccessInner(){
  const params=useSearchParams();
  const sessionId=params.get('session_id');
  const [status,setStatus]=useState<any>(null);
  const [error,setError]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  const [walletTickets,setWalletTickets]=useState<any[]>([]);
  const [walletStatus,setWalletStatus]=useState<any>(null);
  const [walletError,setWalletError]=useState('');
  const [walletBusy,setWalletBusy]=useState<number|null>(null);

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
  useEffect(()=>{
    let active=true;
    if(!paid || !getAccessToken()) { setWalletTickets([]); return; }
    Promise.all([
      authFetch('/payments/my-tickets').then(r=>r.ok?r.json():[]),
      fetch(API+'/wallets/status').then(r=>r.ok?r.json():null).catch(()=>null)
    ]).then(([tickets,providers])=>{
      if(!active)return;
      setWalletTickets(Array.isArray(tickets)?tickets.filter((ticket:any)=>ticket.reference===status?.reference && ticket.order_status==='paid' && !ticket.is_used):[]);
      setWalletStatus(providers);
    }).catch(()=>{if(active)setWalletTickets([]);});
    return ()=>{active=false;};
  },[paid,status?.reference]);

  async function addToWallet(ticket:any,provider:'apple'|'google'){
    setWalletError('');
    setWalletBusy(ticket.id);
    try{
      if(provider==='apple'){
        const response=await authFetch('/wallets/apple/'+ticket.id+'.pkpass',{headers:{Accept:'application/vnd.apple.pkpass'}});
        if(!response.ok)throw new Error((await response.text()).slice(0,220)||'Apple Wallet trenutno nije dostupan.');
        const blob=await response.blob();
        const url=URL.createObjectURL(new Blob([blob],{type:'application/vnd.apple.pkpass'}));
        const a=document.createElement('a');a.href=url;a.download='balkan-events-'+ticket.code+'.pkpass';document.body.appendChild(a);a.click();a.remove();
        window.setTimeout(()=>URL.revokeObjectURL(url),60000);
      }else{
        const response=await authFetch('/wallets/google/'+ticket.id+'/save-url');
        const data=await response.json().catch(()=>({}));
        if(!response.ok||!data.save_url)throw new Error(data.detail||'Google Wallet trenutno nije dostupan.');
        window.location.assign(data.save_url);
      }
    }catch(e:any){setWalletError(e.message||'Greška pri spremanju ulaznice u Wallet.');setWalletBusy(null);}
    if(provider==='apple')setWalletBusy(null);
  }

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
      {paid&&walletTickets.length>0&&<section className="mt-5 rounded-3xl border border-[#eadfd6] bg-white p-5 text-left shadow-sm">
        <h2 className="text-lg font-bold text-[#191923]">Spremite ulaznice u Wallet</h2>
        <p className="mt-1 text-sm text-[#766d66]">Dodajte svaku kupljenu ulaznicu u Apple Wallet ili Google Wallet.</p>
        <div className="mt-4 space-y-3">
          {walletTickets.map((ticket:any)=>(
            <div key={ticket.id} className="rounded-2xl border border-[#eee4dc] p-3">
              <p className="font-semibold text-[#191923]">{ticket.event_title} · {ticket.ticket_type}</p>
              <p className="mt-1 font-mono text-xs text-[#766d66]">{ticket.code}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={()=>addToWallet(ticket,'apple')} disabled={walletBusy!==null||!walletStatus?.apple?.configured} className="rounded-xl bg-black px-2 py-3 text-sm font-semibold text-white disabled:opacity-40">{walletBusy===ticket.id?'Priprema…':' Apple Wallet'}</button>
                <button type="button" onClick={()=>addToWallet(ticket,'google')} disabled={walletBusy!==null||!walletStatus?.google?.configured} className="rounded-xl border border-[#d8d0c8] bg-white px-2 py-3 text-sm font-semibold text-[#24212a] disabled:opacity-40">{walletBusy===ticket.id?'Priprema…':'Google Wallet'}</button>
              </div>
            </div>
          ))}
        </div>
        {walletStatus&&(!walletStatus.apple?.configured||!walletStatus.google?.configured)&&<p className="mt-3 text-xs leading-5 text-[#766d66]">Wallet dugmad će se aktivirati nakon postavljanja službenih certifikata i pristupnih podataka na server.</p>}
        {walletError&&<p role="alert" className="mt-3 break-words text-sm text-rose-700">{walletError}</p>}
      </section>}
      <div className="be-c-success-actions"><Link href="/my-tickets" className="be-c-commerce-pay">Moje ulaznice <span>→</span></Link><Link href="/search" className="be-c-success-secondary">Otkrij još događaja</Link></div>
      <p className="be-c-commerce-footnote">Ulaznice se izdaju isključivo nakon potvrde plaćanja putem webhooka.</p>
    </div></main>
  );
}
export default function SuccessPage(){return <Suspense fallback={<main className="be-c-commerce-page"><p className="be-c-commerce-loading">Učitavanje statusa…</p></main>}><SuccessInner/></Suspense>;}
