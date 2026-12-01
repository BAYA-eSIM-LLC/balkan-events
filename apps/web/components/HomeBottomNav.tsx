"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { T } from "@/lib/i18n";

export default function HomeBottomNav() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return createPortal(
    <nav className="be-c-bottom-nav be-c-home-bottom-nav" aria-label="Glavna navigacija">
      <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/></svg>
        <small><T k="home"/></small>
      </Link>
      <Link href="/search" aria-current={pathname === "/search" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16.2 16.2 4.5 4.5"/></svg>
        <small><T k="search"/></small>
      </Link>
      <Link href="/my-tickets" aria-current={pathname === "/my-tickets" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 10v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-10Z"/><path d="M13 7v2m0 3v2m0 3v0"/></svg>
        <small><T k="tickets"/></small>
      </Link>
      <Link href="/wallet" aria-current={pathname === "/wallet" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-4 5h1"/></svg>
        <small><T k="wallet"/></small>
      </Link>
      <Link href="/profile" aria-current={pathname === "/profile" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
        <small><T k="profile"/></small>
      </Link>
    </nav>,
    document.body
  );
}
