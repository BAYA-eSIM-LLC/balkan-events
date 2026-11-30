"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SafeEventImage from "@/components/SafeEventImage";

type EventRow = { id:number; title:string; slug:string; city?:string; start_at:string; timezone?:string; image_url?:string };
const colors = ["#2D3031","#4A302A","#8F3D08","#6B4B3E","#3A3431","#A85A32","#5A4034","#8A6A55"];
const categories = [
  { name:"Koncerti", key:"concerts" }, { name:"Festivali", key:"festivals" },
  { name:"Sport", key:"sport" }, { name:"Kazalište", key:"theatre" },
  { name:"Kultura", key:"culture" }, { name:"Noćni život", key:"nightlife" },
];
const cities = ["Mostar","Sarajevo","Beograd","Zagreb","Split"];

function CategoryMotion({ type }: { type:string }) {
  if (type === "concerts") return <svg className="be-c-motion" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 25h5l4-11 6 22 6-27 5 16h6" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if (type === "festivals") return <svg className="be-c-motion" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 5v8M24 35v8M5 24h8M35 24h8M10 10l6 6m16 16 6 6m0-28-6 6M16 32l-6 6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/><path d="m24 15 3 6 7 3-7 3-3 7-3-7-7-3 7-3 3-6Z" fill="currentColor"/></svg>;
  if (type === "sport") return <svg className="be-c-motion" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="16" stroke="currentColor" strokeWidth="2.5"/><path d="m24 8 5 8-5 8-9-1-7-7m32 0-7 7 1 9-9 8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"/></svg>;
  if (type === "theatre") return <svg className="be-c-motion" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 9c7 0 10 4 10 10v20c-4-5-7-7-10-7V9Zm32 0c-7 0-10 4-10 10v20c4-5 7-7 10-7V9Z" fill="currentColor"/></svg>;
  if (type === "culture") return <svg className="be-c-motion" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 34c8-1 11-7 15-15 3-6 8-8 15-7-1 7-4 12-10 15-8 4-14 7-20 7Z" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"/><path d="M10 39c8-5 15-8 25-10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>;
  return <svg className="be-c-motion" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M31 8a16 16 0 1 0 9 28A17 17 0 0 1 31 8Z" fill="currentColor"/></svg>;
}

function dateParts(value:string, timezone?:string) {
  const date=new Date(value);
  if(Number.isNaN(date.getTime())) return {day:"",month:""};
  return {
    day:new Intl.DateTimeFormat("bs-BA",{day:"2-digit",timeZone:timezone||"Europe/Sarajevo"}).format(date),
    month:new Intl.DateTimeFormat("en",{month:"short",timeZone:timezone||"Europe/Sarajevo"}).format(date).toUpperCase()
  };
}
function time(value:string, timezone?:string) {
  const date=new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("bs-BA",{hour:"2-digit",minute:"2-digit",timeZone:timezone||"Europe/Sarajevo"}).format(date);
}

export default function VersionCHomeTabs({events}:{events:EventRow[]}) {
  const [tab,setTab]=useState<"pop"|"cat"|"city">("pop");
  const [mounted,setMounted]=useState(false);
  useEffect(()=>setMounted(true),[]);
  const rows = tab==="pop" ? events.map((e)=>({title:e.title,sub:[e.city,mounted?time(e.start_at,e.timezone):""].filter(Boolean).join(" · "),href:`/events/${e.slug}`,day:mounted?dateParts(e.start_at,e.timezone).day:"",month:mounted?dateParts(e.start_at,e.timezone).month:"",category:"",image:e.image_url||""})) :
    tab==="cat" ? categories.map((category)=>({title:category.name,sub:"Pogledaj događaje",href:`/search?category=${encodeURIComponent(category.name==="Noćni život"?"nightlife":category.name.toLowerCase())}`,day:"",month:"",category:category.key,image:""})) :
    cities.map((name)=>({title:name,sub:"Otkrij događaje",href:`/search?city=${encodeURIComponent(name)}`,day:name==="Mostar"?"MO":name==="Sarajevo"?"SA":name==="Beograd"?"BE":name==="Zagreb"?"ZA":"SP",month:"",category:"",image:""}));
  return <>
    <div className="be-c-tabs" role="tablist" aria-label="Istraži događaje">
      {([{id:"pop",label:"Popularno"},{id:"cat",label:"Kategorije"},{id:"city",label:"Gradovi"}] as const).map(x=><button key={x.id} type="button" role="tab" data-tab={x.id} aria-selected={tab===x.id} onClick={()=>setTab(x.id)}>
        <span>{x.id==="pop"?"♨":x.id==="cat"?"▱":"⌖"}</span>{x.label}
      </button>)}
    </div>
    <p className="be-c-tab-description">{tab==="pop"?"Odaberi svoj sljedeći nezaboravan izlazak.":tab==="cat"?"Šta te pokreće?":"Izaberi grad i otkrij događaje."}</p>
    <div className="be-c-list" role="tabpanel">
      {rows.slice(0,tab==="pop"?6:tab==="cat"?6:5).map((row,i)=><Link href={row.href} className="be-c-list-card" key={row.href}>
        {row.image ? <span className="be-c-list-thumb"><SafeEventImage src={row.image} title={row.title}/></span> : <span className={`be-c-date ${row.category?"be-c-date-category":""}`} style={{background:colors[i%colors.length]}}>
          {row.category?<CategoryMotion type={row.category}/>:<><strong>{row.day}</strong>{row.month&&<small>{row.month}</small>}</>}
        </span>}
        <span className="be-c-list-copy"><strong>{row.title}</strong><small>{row.sub}</small></span><span className="be-c-chevron" aria-hidden="true">›</span>
      </Link>)}
      {!rows.length&&<p className="be-c-empty">Trenutno nema objavljenih događaja.</p>}
    </div>
  </>;
}

export function LanguageSelector({className}:{className:string}) {
  const [language,setLanguage]=useState("BS");
  useEffect(()=>{
    try { const saved=localStorage.getItem("balkan-language"); if(saved==="BS"||saved==="HR"||saved==="EN") setLanguage(saved); } catch {}
  },[]);
  return <label className={className} aria-label="Odaberi jezik">
    <select value={language} aria-label="Jezik" onChange={(event)=>{setLanguage(event.target.value);try{localStorage.setItem("balkan-language",event.target.value);}catch{}}}>
      <option value="BS">BS</option><option value="HR">HR</option><option value="EN">EN</option>
    </select>
  </label>;
}
