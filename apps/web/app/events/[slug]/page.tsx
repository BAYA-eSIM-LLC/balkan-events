import { fetchEventBySlug } from "@/lib/api";
import LocalizedDate from "@/components/LocalizedDate";
import Link from "next/link";
import BuyTickets from "./BuyTickets";
import { notFound } from "next/navigation";
import Countdown from "@/components/Countdown";
import ShareButtons from "@/components/ShareButtons";
import Sponsors from "@/components/Sponsors";
import EventHeroImage from "@/components/EventHeroImage";
import type { Metadata } from "next";
import LanguageSelector from "@/components/LanguageSelector";
import LocalizedText from "@/components/LocalizedText";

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
  const jsonLd={"@context":"https://schema.org","@type":"Event",name:event.title,description:event.short_description||event.title,startDate:event.start_at,endDate:event.end_at||event.start_at,eventStatus:"https://schema.org/EventScheduled",eventAttendanceMode:"https://schema.org/OfflineEventAttendanceMode",location:{"@type":"Place",name:event.venue_name||event.city||"Lokacija",address:{"@type":"PostalAddress",addressLocality:event.city||"",addressCountry:event.country||"BA"}},image:img,organizer:{"@type":"Organization",name:"BALKAN EVENTS",url:"https://balkanevents.org"},offers:{"@type":"Offer",url:shareUrl,availability:"https://schema.org/InStock",priceCurrency:"EUR"}};
  return <div className="be-c be-c-event">
    <div className="be-c-container">
      <header className="be-c-event-header">
        <Link href="/" aria-label="Nazad na događaje" className="be-c-back">←</Link>
        <strong>Balkan Events</strong>
        <div className="be-c-event-header-actions"><LanguageSelector /><Link href="/login" className="be-c-login"><LocalizedText k="login" /></Link></div>
      </header>
      <EventHeroImage src={img} title={event.title}/>
      <section className="be-c-event-panel be-c-event-summary">
        <span className="be-c-eyebrow"><LocalizedText k="event" /></span>
        <h1>{event.title}</h1>
        <div>{event.city&&<span>{event.city}{event.country?`, ${event.country}`:""}<br/></span>}<LocalizedDate value={event.start_at} timezone={event.timezone || "Europe/Sarajevo"} />{event.venue_name?<><br/>{event.venue_name}</>:null}</div>
        {event.start_at&&<div className="be-c-countdown"><Countdown date={event.start_at}/></div>}
        {event.short_description&&<p>{event.short_description}</p>}
      </section>
      {(event.performers?.length??0)>0&&<section className="be-c-event-panel be-c-description">
        <h2><LocalizedText k="performers" /></h2>
        {(event.performers??[]).map((person:any)=><div className="be-c-performer" key={person.id}>
          {person.image_url&&<img src={person.image_url} alt={person.name}/>}
          <div><strong>{person.name}</strong><small>{person.role||<LocalizedText k="performerRole" />}</small>{person.bio&&<p>{person.bio}</p>}</div>
        </div>)}
      </section>}
      {videoId&&<section className="be-c-event-panel">
        <h2><LocalizedText k="video" /></h2>
        <div className="be-c-video"><iframe src={`https://www.youtube.com/embed/${videoId}`} title={`${event.title} video`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div>
      </section>}
      <Sponsors position="EVENT_PAGE" eventId={event.id}/>
      <section className="be-c-event-panel be-c-share-panel">
        <span className="be-c-eyebrow"><LocalizedText k="share" /></span>
        <ShareButtons title={event.title} url={shareUrl}/>
      </section>
      <section className="be-c-event-panel be-c-ticket-panel" id="buy">
        <h2><LocalizedText k="tickets" /></h2>
        <Link href={`/events/${slug}/seats`} className="be-c-seats-link"><LocalizedText k="seatMap" /> →</Link>
        <BuyTickets eventId={event.id}/>
      </section>
      <Link href="/search" className="be-c-back-to-events">← <LocalizedText k="backToEvents" /></Link>
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
  </div>;
}
