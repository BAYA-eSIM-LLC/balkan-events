export const dynamic = "force-dynamic";

import Link from "next/link";
import { fetchEvents, API, formatDate } from "@/lib/api";
import VersionCHomeTabs from "@/components/VersionCHomeTabs";
import LanguageSelector from "@/components/LanguageSelector";
import LocalizedText from "@/components/LocalizedText";

type EventItem = {
  id:number; title:string; slug:string; city?:string; country?:string; venue_name?:string;
  start_at:string; timezone?:string; image_url?:string; short_description?:string; is_featured?:boolean;
};

async function getMinimumPrices(events:EventItem[]) {
  const prices:Record<number,number>={};
  await Promise.all(events.map(async event=>{
    try {
      const response=await fetch(`${API}/events/${event.id}/ticket-types`,{cache:"no-store"});
      if(!response.ok)return;
      const tickets=await response.json();
      const values=(Array.isArray(tickets)?tickets:[]).map((t:{price?:number})=>Number(t.price)).filter((p:number)=>Number.isFinite(p)&&p>0);
      if(values.length)prices[event.id]=Math.min(...values);
    } catch { /* keep price unavailable when API has no verified value */ }
  }));
  return prices;
}

export default async function HomePage() {
  const events:EventItem[]=await fetchEvents("/events/upcoming");
  const zeljko=events.find(e=>e.title.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().includes("zeljko joksimovic"));
  const featured=zeljko||events.find(e=>e.is_featured)||events[0]||null;
  const list=events.filter(e=>e.id!==featured?.id).slice(0,4);
  const prices=await getMinimumPrices([...(featured?[featured]:[]),...list]);
  return <div className="be-c be-c-home">
    <div className="be-c-container">
      <header className="be-c-home-header">
        <Link href="/" className="be-c-brand">Balkan Events</Link>
        <div className="be-c-home-header-actions">
          <LanguageSelector />
          <Link href="/login" className="be-c-login"><LocalizedText k="login" /></Link>
        </div>
      </header>
      <Link href="/search" className="be-c-search-link">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
        <LocalizedText k="searchPrompt" />
      </Link>
      {featured&&<Link href={`/events/${featured.slug}`} className="be-c-featured">
        <span className="be-c-featured-copy">
          <span className="be-c-eyebrow"><LocalizedText k="featured" /></span>
          <strong>{featured.title}</strong>
          <span>{formatDate(featured.start_at,featured.timezone||"Europe/Sarajevo")}{featured.city? ` · ${featured.city}`:""}</span>
        </span>
        <span className="be-c-price-badge"><small><LocalizedText k="from" /></small><strong>{prices[featured.id]!==undefined?`${prices[featured.id].toFixed(2)} €` : <LocalizedText k="tickets" />}</strong></span>
      </Link>}
      <VersionCHomeTabs events={list}/>
      <a href="https://bayaesim.com" target="_blank" rel="noopener noreferrer" className="be-c-esim-card">
        <span><strong><LocalizedText k="traveling" /></strong><small><LocalizedText k="esim" /></small></span><span aria-hidden="true">↗</span>
      </a>
      <nav className="be-c-footer-links" aria-label="Informacije">
        <Link href="/organizer"><LocalizedText k="becomeOrganizer" /></Link>
        <Link href="/support"><LocalizedText k="support" /></Link>
        <Link href="/refund"><LocalizedText k="refund" /></Link>
        <Link href="/terms"><LocalizedText k="terms" /></Link>
        <Link href="/privacy"><LocalizedText k="privacy" /></Link>
      </nav>
      <div className="be-c-copyright">© 2026 BALKAN EVENTS · BAYA eSIM LLC</div>
      <nav className="be-c-bottom-nav" aria-label="Brza navigacija">
        <Link href="/" aria-current="page"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 11l8-7 8 7v9H4z"/></svg><LocalizedText k="home" /></Link>
        <Link href="/search"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><LocalizedText k="search" /></Link>
        <Link href="/cities"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg><LocalizedText k="cities" /></Link>
      </nav>
    </div>
  </div>;
}
