'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { adminFetch } from '@/lib/admin-api';
import { logoutAdmin } from '@/lib/auth';

const groups: {label:string;items:[string,string,string,string[]][]}[] = [
 { label:'UPRAVLJANJE', items:[
  ['/admin','Pregled','◫',['admin','superadmin']],
  ['/admin/users','Korisnici','♙',['admin','superadmin']],
  ['/admin/organizations','Organizacije','▣',['admin','superadmin','organizer_reviewer']],
  ['/admin/events','Događaji','✦',['admin','superadmin','event_moderator']],
  ['/admin/orders','Narudžbe','▤',['admin','superadmin']],
  ['/admin/tickets','Ulaznice','▧',['admin','superadmin']]
 ]},
 { label:'POSLOVANJE', items:[
  ['/admin/finance','Finansije','◈',['admin','superadmin','finance_admin']],
  ['/admin/support','Podrška','♡',['admin','superadmin','support_admin']],
  ['/admin/notes','Bilješke','▤',['admin','superadmin','support_admin','event_moderator','organizer_reviewer']],
  ['/admin/venues','Lokacije i dvorane','⌖',['admin','superadmin']],
  ['/admin/performers','Izvođači','♫',['admin','superadmin']]
 ]},
 { label:'SISTEM', items:[
  ['/admin/audit','Audit log','⌁',['admin','superadmin','security_admin']],
  ['/admin/settings','Postavke','⚙',['superadmin']]
 ]}
];
export default function AdminLayout({children}:{children:React.ReactNode}) {
 const path=usePathname(), router=useRouter();
 const [user,setUser]=useState<{email:string;role:string}|null>(null);
 const [loading,setLoading]=useState(true),[mobileOpen,setMobileOpen]=useState(false);
 const role=String(user?.role||'').toLowerCase();
 const visibleGroups=groups.map(g=>({...g,items:g.items.filter(item=>item[3].includes(role))})).filter(g=>g.items.length>0);
 const visiblePaths=visibleGroups.flatMap(g=>g.items.map(item=>item[0]));
 useEffect(()=>{if(!loading&&user&&!visiblePaths.some(p=>p==='/admin'?path==='/admin':path===p||path.startsWith(p+'/'))){router.replace(visiblePaths[0]||'/login')}},[loading,user,path,router]);
 useEffect(()=>{let live=true; adminFetch('/admin/me').then(d=>{const role=String(d?.role||'').toUpperCase();if(!['ADMIN','SUPERADMIN','EVENT_MODERATOR','ORGANIZER_REVIEWER','FINANCE_ADMIN','SUPPORT_ADMIN','SECURITY_ADMIN'].includes(role)){void logoutAdmin();router.replace('/login');return}if(live)setUser(d)}).catch(()=>{if(live)router.replace('/login?next='+encodeURIComponent(path))}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[router,path]);
 async function logout(){await logoutAdmin();router.replace('/login')}
 if(loading)return <div className="min-h-screen grid place-items-center bg-[#0b1220] text-white"><div className="text-center"><div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-amber-400"/><p className="text-sm text-slate-400">Provjera administratorskog pristupa…</p></div></div>;
 if(!user)return <div className="min-h-screen bg-[#0b1220]"/>;
 const sidebar=<aside className="hidden h-full w-[270px] shrink-0 flex-col lg:flex border-r border-white/10 bg-[#101a2c] text-white">
  <div className="border-b border-white/10 px-6 py-6"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 font-black text-slate-950">BE</div><div><div className="font-black tracking-wide">BALKAN EVENTS</div><div className="text-[10px] font-bold tracking-[.22em] text-amber-300">CONTROL CENTER</div></div></div></div>
  <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">{visibleGroups.map(g=><section key={g.label}><p className="px-3 pb-2 text-[10px] font-bold tracking-[.2em] text-slate-500">{g.label}</p><div className="space-y-1">{g.items.map(([href,label,ico])=><Link key={href} href={href} onClick={()=>setMobileOpen(false)} className={'flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition '+(path===href?'bg-amber-400/15 font-semibold text-amber-200 ring-1 ring-amber-300/20':'text-slate-300 hover:bg-white/5 hover:text-white')}><span className="w-5 text-center text-base">{ico}</span>{label}</Link>)}</div></section>)}</nav>
  <div className="border-t border-white/10 p-4"><div className="truncate text-xs font-semibold text-white">{user.email}</div><div className="mt-1 text-[10px] font-bold tracking-wider text-amber-300">{user.role}</div><button onClick={logout} className="mt-4 w-full rounded-xl border border-white/10 px-3 py-2.5 text-left text-xs text-slate-300 hover:bg-white/5">↪ Odjava</button></div>
 </aside>;
 return <div className="min-h-screen bg-[#0b1220] text-slate-100"><div className="flex min-h-screen">{sidebar}<main className="min-w-0 flex-1"><header className="sticky top-0 z-30 flex h-[66px] items-center justify-between border-b border-white/10 bg-[#0b1220]/90 px-4 backdrop-blur-xl md:px-8"><div className="flex items-center gap-3"><button className="rounded-lg border border-white/10 px-3 py-2 text-sm lg:hidden" onClick={()=>setMobileOpen(v=>!v)}>☰</button><span className="text-xs font-bold tracking-[.18em] text-slate-400">SUPER ADMIN / {path.split('/').filter(Boolean).slice(1).join(' / ').toUpperCase()||'DASHBOARD'}</span></div><div className="flex items-center gap-2 text-xs text-emerald-300"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Administratorski pristup</div></header><div className="mx-auto max-w-[1500px] p-4 md:p-8">{children}</div></main></div>{mobileOpen&&<div className="fixed inset-0 z-50 flex lg:hidden"><div className="h-full [&>aside]:!flex">{sidebar}</div><button aria-label="Zatvori meni" onClick={()=>setMobileOpen(false)} className="flex-1 bg-black/60"/></div>}</div>
}
