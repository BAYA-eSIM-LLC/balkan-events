"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

type EventRow = { id:number; title:string; slug:string; city?:string; start_at:string; timezone?:string };
const colors = ["#23363F","#4A2A1C","#2E2A4A","#34402C","#4A302A","#2C3558","#34452E","#14506E"];
const categories = [
  { key:"categoryConcerts", slug:"concerts" },
  { key:"categoryFestivals", slug:"festivals" },
  { key:"categorySports", slug:"sports" },
  { key:"categoryTheatre", slug:"theatre" },
  { key:"categoryCulture", slug:"culture" },
  { key:"categoryNightlife", slug:"nightlife" },
] as const;
const cities = ["Mostar","Sarajevo","Beograd","Zagreb","Split"];
const dateLocales: Record<string,string> = {
  BS:"bs-BA", HR:"hr-HR", SRB:"sr-RS", CG:"sr-ME", MKD:"mk-MK", SLO:"sl-SI", ENG:"en-US",
};

function dateParts(value:string, timezone:string | undefined, locale:string) {
  const date=new Date(value);
  if(Number.isNaN(date.getTime())) return {day:"",month:""};
  return {
    day:new Intl.DateTimeFormat(locale,{day:"2-digit",timeZone:timezone||"Europe/Sarajevo"}).format(date),
    month:new Intl.DateTimeFormat(locale,{month:"short",timeZone:timezone||"Europe/Sarajevo"}).format(date).toUpperCase()
  };
}
function time(value:string, timezone:string | undefined, locale:string) {
  const date=new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(locale,{hour:"2-digit",minute:"2-digit",timeZone:timezone||"Europe/Sarajevo"}).format(date);
}
export default function VersionCHomeTabs({events}:{events:EventRow[]}) {
  const { t, language } = useLanguage();
  const locale = dateLocales[language] || "bs-BA";
  const [tab,setTab]=useState<"pop"|"cat"|"city">("pop");
  const [mounted,setMounted]=useState(false);
  useEffect(()=>setMounted(true),[]);
  const rows = tab==="pop" ? events.map((e)=>({title:e.title,sub:[e.city,mounted?time(e.start_at,e.timezone,locale):""].filter(Boolean).join(" · "),href:`/events/${e.slug}`,day:mounted?dateParts(e.start_at,e.timezone,locale).day:"",month:mounted?dateParts(e.start_at,e.timezone,locale).month:""})) :
    tab==="cat" ? categories.map((category)=>({title:t(category.key),sub:t("viewEvents"),href:`/search?category=${category.slug}`,day:t(category.key).slice(0,1),month:""})) :
    cities.map((name)=>({title:name,sub:t("discoverEvents"),href:`/search?city=${encodeURIComponent(name)}`,day:name==="Mostar"?"MO":name==="Sarajevo"?"SA":name==="Beograd"?"BE":name==="Zagreb"?"ZA":"SP",month:""}));
  return <>
    <div className="be-c-tabs" role="tablist" aria-label={t("events")}>
      {([{id:"pop",label:t("popular")},{id:"cat",label:t("categories")},{id:"city",label:t("cities")}] as const).map(x=><button key={x.id} type="button" role="tab" data-tab={x.id} aria-selected={tab===x.id} onClick={()=>setTab(x.id)}>{x.label}</button>)}
    </div>
    <p className="be-c-tab-description">{tab==="pop"?t("popularDescription"):tab==="cat"?t("categoryDescription"):t("cityDescription")}</p>
    <div className="be-c-list" role="tabpanel">
      {rows.slice(0, tab==="pop"?4:tab==="cat"?6:5).map((row,i)=><Link href={row.href} className="be-c-list-card" key={row.href}>
        <span className="be-c-date" style={{background:colors[i%colors.length]}}><strong>{row.day}</strong>{row.month&&<small>{row.month}</small>}</span>
        <span className="be-c-list-copy"><strong>{row.title}</strong><small>{row.sub}</small></span><span className="be-c-chevron" aria-hidden="true">›</span>
      </Link>)}
      {!rows.length&&<p className="be-c-empty">{t("noEvents")}</p>}
    </div>
  </>;
}
