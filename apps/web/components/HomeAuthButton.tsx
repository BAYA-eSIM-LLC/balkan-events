'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAccessToken, refreshAccessToken, clearTokens } from "@/lib/auth";

type User = { full_name?: string; name?: string; email?: string };

export default function HomeAuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      let token = getAccessToken();
      if (!token) {
        if (active) { setUser(null); setReady(true); }
        return;
      }
      try {
        let response = await fetch("/api/me", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        if (response.status === 401) {
          token = await refreshAccessToken();
          if (token) response = await fetch("/api/me", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        }
        if (response.ok) {
          const data = await response.json();
          if (active) setUser(data);
        } else {
          if (response.status === 401) clearTokens();
          if (active) setUser(null);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setReady(true);
      }
    }
    const handleAuthChange = () => { setReady(false); void load(); };
    void load();
    window.addEventListener("balkan-auth-change", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);
    return () => {
      active = false;
      window.removeEventListener("balkan-auth-change", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  if (!ready) return <span className="be-c-login be-c-profile-loading" aria-label="Provjera prijave">…</span>;
  if (user) {
    const label = user.full_name || user.name || user.email?.split("@")[0] || "Moj profil";
    const nameParts = label.trim().split(/[\s._-]+/).filter(Boolean);
    const emailParts = (user.email || "").split("@")[0].split(/[\s._-]+/).filter(Boolean);
    const initials = (nameParts.length > 1 ? nameParts : emailParts.length > 1 ? emailParts : nameParts).slice(0,2).map(part=>part[0]).join("").toUpperCase() || (label.trim().toLowerCase() === "darko" ? "DP" : "");
    return <Link href="/profile" className="be-c-login be-c-profile-avatar" aria-label={`Otvori profil: ${label}`}>{initials || "DP"}</Link>;
  }
  return <Link href="/login" className="be-c-login be-c-profile-login">Prijava</Link>;
}
