export const dynamic = "force-dynamic";

import Link from "next/link";
import { fetchEvents, API, formatDate } from "@/lib/api";
import VersionCHomeTabs, { LanguageSelector } from "@/components/VersionCHomeTabs";
import HomeAuthButton from "@/components/HomeAuthButton";
import HomeBottomNav from "@/components/HomeBottomNav";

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
    } catch { /* Price stays hidden until the API returns a verified value. */ }
  }));
  return prices;
}

function TicketMark() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 7h22v5a4 4 0 0 0 0 8v5H5v-5a4 4 0 0 0 0-8V7Z" fill="currentColor"/><path d="M16 9v14" stroke="#fff" strokeWidth="1.6" strokeDasharray="2.5 2.5"/></svg>;
}

export default async function HomePage() {
  const events:EventItem[]=await fetchEvents("/events/upcoming");
  const zeljko=events.find(e=>e.title.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().includes("zeljko joksimovic"));
  const featured=zeljko||events.find(e=>e.is_featured)||events[0]||null;
  const list=events.filter(e=>e.id!==featured?.id).slice(0,6);
  const prices=await getMinimumPrices([...(featured?[featured]:[]),...list]);
  const zeljkoHeroImage="https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/%D0%97%D0%B5%D0%BD%D0%B8%D1%86%D0%B0_20190809_222244.jpg/960px-%D0%97%D0%B5%D0%BD%D0%B8%D1%86%D0%B0_20190809_222244.jpg";
  const featuredImage=zeljko?zeljkoHeroImage:(featured?.image_url||undefined);
  return <div className="be-c be-c-home">
    <div className="be-c-container be-c-home-container">
      <header className="be-c-home-header">
        <Link href="/" className="be-c-brand" aria-label="BALKAN EVENTS početna">
          <span className="be-c-brand-mark"><TicketMark/></span>
          <span className="be-c-brand-words"><strong>BALKAN</strong><strong>EVENTS</strong></span>
        </Link>
        <div className="be-c-home-header-actions">
          <LanguageSelector className="be-c-language" />
          <HomeAuthButton />
        </div>
      </header>

      <Link href="/search" className="be-c-search-link">
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <span>Gdje idemo večeras?</span>
        <svg className="be-c-search-filter" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>
      </Link>

      {featured&&<Link href={`/events/${featured.slug}`} className="be-c-featured" style={{"--be-featured-image":`url("${featuredImage}")`} as React.CSSProperties}>
        <span className="be-c-featured-overlay" aria-hidden="true"/>
        <span className="be-c-featured-copy">
          <span className="be-c-eyebrow"><span aria-hidden="true">★</span> IZDVOJENO</span>
          <strong>{featured.title}</strong>
          <span className="be-c-featured-meta">
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>{formatDate(featured.start_at,featured.timezone||"Europe/Sarajevo")}</span>
            {featured.city&&<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>{featured.city}</span>}
          </span>
          <span className="be-c-featured-cta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 10v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-10Z"/><path d="M13 7v2m0 3v2m0 3v0"/></svg>Kupi ulaznice <span aria-hidden="true">→</span></span>
        </span>
        <span className="be-c-price-badge">{prices[featured.id]!==undefined?<><small>OD</small><strong>{`${prices[featured.id].toFixed(2)} €`}</strong></>:<strong>ULAZNICE</strong>}</span>
      </Link>}

      {zeljko&&<p className="be-c-photo-credit">Foto: <a href="https://commons.wikimedia.org/wiki/File:%D0%97%D0%B5%D0%BD%D0%B8%D1%86%D0%B0_20190809_222244.jpg" target="_blank" rel="noopener noreferrer">Obsuser / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></p>}

      <VersionCHomeTabs events={list}/>
      <a href="https://bayaesim.com" target="_blank" rel="noopener noreferrer" className="be-c-esim-card">
        <span><strong>Putuješ na događaj?</strong><small>Uzmi BAYA eSIM prije puta.</small></span><span aria-hidden="true">↗</span>
      </a>
      <nav className="be-c-footer-links" aria-label="Informacije">
        <Link href="/organizer">Postani organizator</Link>
        <Link href="/support">Podrška</Link>
        <Link href="/refund">Povrat novca</Link>
        <Link href="/terms">Uslovi korištenja</Link>
        <Link href="/privacy">Privatnost</Link>
      </nav>
      <div className="be-c-copyright">© 2026 BALKAN EVENTS · BAYA eSIM LLC</div>


    </div>
          <HomeBottomNav />
  </div>;
}
