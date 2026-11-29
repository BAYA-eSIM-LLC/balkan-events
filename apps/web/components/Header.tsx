'use client';
import Link from 'next/link';
import { useState } from 'react';

export default function Header() {
  const [q, setQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-[#e8d9cd] bg-[#f5e9df]/95 backdrop-blur-xl">
      <div className="be-shell flex min-h-[82px] items-center gap-4 py-3">
        <Link href="/" aria-label="BALKAN EVENTS početna" className="flex shrink-0 items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f36a16] text-2xl font-bold text-white shadow-lg shadow-orange-900/15">✦</span>
          <span className="text-[19px] font-black leading-[1.02] tracking-tight text-[#171717]">BALKAN<br/><span className="text-[#c65322]">EVENTS</span></span>
        </Link>
        <form action="/search" className="ml-auto hidden max-w-[540px] flex-1 items-center gap-2 rounded-full border border-[#ddd2c9] bg-white p-1.5 pl-4 shadow-sm sm:flex">
          <input name="q" value={q} onChange={e => setQ(e.target.value)} placeholder="Pretraži događaje, izvođače, grad..." className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none" />
          <button type="submit" className="rounded-full bg-[#c65322] px-5 py-3 text-sm font-bold text-white hover:bg-[#a94018]">Traži</button>
        </form>
        <Link href="/login" className="ml-auto rounded-full bg-[#171717] px-5 py-3 text-sm font-bold text-white sm:ml-0">Prijava</Link>
        <button type="button" aria-label="Otvori meni" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="rounded-full border border-[#d8c9bf] bg-white px-4 py-3 text-xl leading-none">☰</button>
      </div>
      {menuOpen && <nav className="be-shell flex flex-wrap gap-5 border-t border-[#e8d9cd] py-4 text-sm font-semibold">
        <Link href="/search" onClick={() => setMenuOpen(false)}>Događaji</Link>
        <Link href="/categories" onClick={() => setMenuOpen(false)}>Kategorije</Link>
        <Link href="/login" onClick={() => setMenuOpen(false)}>Moj profil</Link>
      </nav>}
    </header>
  );
}
