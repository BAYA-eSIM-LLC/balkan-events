import { fetchEventBySlug, formatDate } from "@/lib/api";
import Link from "next/link";
import BuyTickets from "./BuyTickets";
import { notFound } from "next/navigation";
import Countdown from "@/components/Countdown";
import ShareButtons from "@/components/ShareButtons";
import Sponsors from "@/components/Sponsors";
import EventHeroImage from "@/components/EventHeroImage";
import type { Metadata } from "next";
import { LanguageSwitcher, T } from "@/lib/i18n";

const EVENT_VIDEOS:Record<string,string>={"zeljko-joksimovic-ljubuski":"TVmIAwSrT78"};

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params; const event=await fetchEventBySlug(slug);
  if(!event)return {title:"Događaj nije pronađen"};
  const title=`${event.title} – Ulaznice`;
  const description=event.short_description||`Kupi ulaznice za ${event.title}. ${event.city||""} ${event.venue_name||""}`.trim();
  const url=`https://balkanevents.org/events/${slug}`;
  return {title,description,openGraph:{title,description,url,type:"website",images:event.image_url?[{url:event.image_url,width:1200,height:630}]:undefined},twitter:{card:"summary_large_image",title,description},alternates:{canonical:url}};
}

export default async function EventPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params; const event=await fetchEventBySlug(slug); if(!event)notFound();
  const img=event.image_url||"https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1600&q=80";
  const shareUrl=`https://balkanevents.org/events/${slug}`; const videoId=EVENT_VIDEOS[slug];
  const mapQuery=[event.venue_name,event.city,event.country].filter(Boolean).join(", ");
  const mapUrl=mapQuery?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`:"";
  const jsonLd={"@context":"https://schema.org","@type":"Event",name:event.title,description:event.short_description||event.title,startDate:event.start_at,endDate:event.end_at||event.start_at,eventStatus:"https://schema.org/EventScheduled",eventAttendanceMode:"https://schema.org/OfflineEventAttendanceMode",location:{"@type":"Place",name:event.venue_name||event.city||"Lokacija",address:{"@type":"PostalAddress",addressLocality:event.city||"",addressCountry:event.country||"BA"}},image:img,organizer:{"@type":"Organization",name:"BALKAN EVENTS",url:"https://balkanevents.org"},offers:{"@type":"Offer",url:shareUrl,availability:"https://schema.org/InStock",priceCurrency:"EUR"}};
  return <div className="be-c be-c-event">
    <div className="be-c-container">
      <header className="be-c-event-header">
        <Link href="/" aria-label="Nazad na događaje" className="be-c-back">←</Link>
        <strong>Balkan Events</strong>
        <LanguageSwitcher className="be-c-language" />
        <Link href="/login" className="be-c-login"><T k="login"/></Link>
      </header>
      <EventHeroImage src={img} title={event.title} />
      <section className="be-c-event-panel be-c-event-summary">
        <span className="be-c-eyebrow"><T k="event"/></span>
        <h1>{event.title}</h1>
        <div>{event.city&&<span>{event.city}{event.country?`, ${event.country}`:""}<br/></span>}{formatDate(event.start_at,event.timezone)}{event.venue_name?<><br/>{event.venue_name}</>:null}</div>
        {event.start_at&&<div className="be-c-countdown"><Countdown date={event.start_at}/></div>}
        {event.short_description&&<p>{event.short_description}</p>}
      </section>
      {mapQuery&&<section className="be-c-event-panel be-c-map-panel">
        <h2><T k="eventLocation"/></h2>
        <p>{mapQuery}</p>
        <div className="be-c-map-frame"><iframe title={`Mapa lokacije: ${event.title}`} src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>
        <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="be-c-map-link">Otvori u Google Maps →</a>
      </section>}
      {(event.performers?.length??0)>0&&<section className="be-c-event-panel be-c-description">
        <h2><T k="performers"/></h2>
        {(event.performers??[]).map((person:any)=><div className="be-c-performer" key={person.id}>
          {person.image_url&&<img src={person.image_url} alt={person.name}/>}
          <div><strong>{person.name}</strong><small>{person.role||"Izvođač"}</small>{person.bio&&<p>{person.bio}</p>}</div>
        </div>)}
      </section>}
      {videoId&&<section className="be-c-event-panel">
        <h2><T k="video"/></h2>
        <div className="be-c-video"><iframe src={`https://www.youtube.com/embed/${videoId}`} title={`${event.title} video`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div>
      </section>}
      <Sponsors position="EVENT_PAGE" eventId={event.id} title="Sponzori"/>
      <section className="be-c-event-panel be-c-share-panel">
        <span className="be-c-eyebrow"><T k="share"/></span>
        <ShareButtons title={event.title} url={shareUrl}/>
      </section>
      <section className="be-c-event-panel be-c-ticket-panel" id="buy">
        <h2><T k="tickets"/></h2>
        <Link href={`/events/${slug}/seats`} className="be-c-seats-link"><T k="chooseSeat"/> →</Link>
        <BuyTickets eventId={event.id}/>
      </section>
      <Link href="/search" className="be-c-back-to-events">← <T k="backToEvents"/></Link>
      <div className="be-c-sticky-buy"><a href="#buy"><T k="buy"/></a></div>
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
  </div>;
}
