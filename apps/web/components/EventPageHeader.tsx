'use client';

import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import UserAccountLink from '@/components/UserAccountLink';
import { LanguageSwitcher } from '@/lib/i18n';

export default function EventPageHeader() {
  return (
    <header className="be-c-event-header">
      <Link href="/" aria-label="Nazad na početnu" className="be-c-back">←</Link>
      <BrandLogo variant="header" />
      <LanguageSwitcher className="be-c-language" />
      <UserAccountLink />
    </header>
  );
}
