'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authFetch } from '@/lib/auth';
const API = process.env.NEXT_PUBLIC_API_URL || '/api';
type TicketType = { id:number; name:string; available:number; price:number|string; currency:string; description?:string|null };
function formatPrice(value:number|string,currency:string) {
  const amount=Number(value);
  if(!Number.isFinite(amount)) return String(value)+' '+currency;
  return new Intl.NumberFormat('bs-BA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(amount)+' '+currency;
}
export default function BuyTickets({eventId,eventSlug}:{eventId:number;eventSlug:string}) {
  const router=useRouter();
  const [types,setTypes]=useState<TicketType[]>([]);
  const [selected,setSelected]=useState<number|null>(null);
  const [msg,setMsg]=useState('');
  const [loadingTypes,setLoadingTypes]=useState(true);
  const [buying,setBuying]=useState(false);
  useEffect(()=>{
    let active=true;
    fetch(API+'/events/'+eventId+'/ticket-types')
      .then(r=>{if(!r.ok) throw new Error('Ulaznice trenutno nisu dostupne.'); return r.json();})
      .then(data=>{if(active)setTypes(Array.isArray(data)?data:[]);})
      .catch(()=>{if(active)setTypes([]);})
      .finally(()=>{if(active)setLoadingTypes(false);});
    return ()=>{active=false;};
  },[eventId]);
  // Seat maps are a separate experience and must never appear as a €0 ticket type.
  const purchasableTypes=useMemo(()=>types.filter(t=>!/seat\s*map|mapa\s*sjedišta/i.test(t.name||'')),[types]);
  const selectedType=purchasableTypes.find(t=>t.id===selected)||null;
  const buy=async()=>{
    const token=localStorage.getItem('token');
    if(!token){router.push('/login?next='+encodeURIComponent('/events/'+eventSlug));return;}
    if(!selected||buying)return;
    setBuying(true);setMsg('');
    try{
      const r=await authFetch('/orders',{method:'POST',body:JSON.stringify({items:[{ticket_type_id:selected,quantity:1}]})});
      const d=await r.json().catch(()=>({}));
      if(r.ok){
        if(d?.id===undefined||d?.id===null||String(d.id).trim()===''){
          setMsg('Narudžba je kreirana, ali nedostaje referenca za nastavak. Obratite se podršci prije ponovnog pokušaja.');
          setBuying(false);
          return;
        }
        // Use a full document navigation so Safari cannot reuse a stale Next.js client route manifest.
        window.location.assign('/checkout?order='+encodeURIComponent(String(d.id)));
        return;
      }
      if(r.status===401){router.push('/login?next='+encodeURIComponent('/events/'+eventSlug));}
      else{setMsg(d.detail||'Kupovinu trenutno nije moguće pokrenuti.');setBuying(false);}
    }catch{setMsg('Greška pri kreiranju narudžbe. Pokušajte ponovo.');setBuying(false);}
  };
  if(loadingTypes)return <div className="be-c-ticket-loading" aria-live="polite">Učitavamo dostupne ulaznice…</div>;
  if(!purchasableTypes.length)return <div className="be-c-ticket-empty">Trenutno nema dostupnih kategorija ulaznica. Provjerite ponovo uskoro.</div>;
  return (
    <div className="be-c-ticket-picker">
      <div className="be-c-ticket-list" role="radiogroup" aria-label="Odaberi kategoriju ulaznice">
        {purchasableTypes.map(t=>{
          const available=Math.max(0,Number(t.available)||0);
          const isSelected=selected===t.id;
          const soldOut=available<=0;
          return <label key={t.id} className={'be-c-ticket-choice '+(isSelected?'is-selected ':'')+(soldOut?'is-sold-out':'')}>
            <input type="radio" name="ticket" value={t.id} checked={isSelected} disabled={soldOut} onChange={()=>setSelected(t.id)}/>
            <span className="be-c-ticket-choice-main">
              <strong>{t.name}</strong>
              {t.description&&<small>{t.description}</small>}
              <small className={soldOut?'be-c-ticket-sold-label':'be-c-ticket-stock'}>{soldOut?'Rasprodano':available+' dostupno'}</small>
            </span>
            <span className="be-c-ticket-price">{formatPrice(t.price,t.currency||'EUR')}</span>
            <span className="be-c-ticket-radio" aria-hidden="true">{isSelected?'✓':''}</span>
          </label>;
        })}
      </div>
      {selectedType&&<div className="be-c-ticket-total"><span>Odabrana ulaznica</span><strong>{selectedType.name} · {formatPrice(selectedType.price,selectedType.currency||'EUR')}</strong></div>}
      <button onClick={buy} disabled={!selected||buying||!selectedType||Number(selectedType.available)<=0}>{buying?'Pripremamo narudžbu…':'KUPI ULAZNICU · NASTAVI NA PLAĆANJE'} <span aria-hidden="true">→</span></button>
      {msg&&<p className="be-c-ticket-error" role="alert">{msg}</p>}
      <small className="be-c-ticket-note">Odaberi kategoriju ulaznice. Cijena i raspoloživost potvrđuju se prije kreiranja narudžbe.</small>
    </div>
  );
}
