'use client';

import Link from 'next/link';
import { T } from '@/lib/i18n';
import { useAuthSession } from '@/lib/useAuthSession';

export default function UserAccountLink({ className = '' }: { className?: string }) {
  const { user, status, hasToken } = useAuthSession();
  if (status === 'checking') {
    return <span className={`be-c-login be-c-profile-loading ${className}`} aria-label="Provjera korisničke sesije">…</span>;
  }
  if (status === 'anonymous' && !hasToken) {
    return <Link href="/login" className={`be-c-login be-c-profile-login ${className}`}><T k="login"/></Link>;
  }

  const label = user?.full_name || user?.name || user?.email?.split('@')[0] || 'Moj profil';
  const nameParts = label.trim().split(/[\s._-]+/).filter(Boolean);
  const emailParts = (user?.email || '').split('@')[0].split(/[\s._-]+/).filter(Boolean);
  const initials = (nameParts.length > 1 ? nameParts : emailParts.length > 1 ? emailParts : nameParts)
    .slice(0, 2).map(part => part[0]).join('').toUpperCase();

  return (
    <Link href="/profile" className={`be-c-login be-c-account-link ${className}`} aria-label={`Otvori profil: ${label}`}>
      <span className="be-c-account-initials" aria-hidden="true">{initials || 'BE'}</span>
      <span className="be-c-account-name">{label}</span>
    </Link>
  );
}
