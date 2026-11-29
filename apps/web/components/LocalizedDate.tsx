'use client';

import { useLanguage } from '@/components/LanguageProvider';

const locales: Record<string, string> = {
  BS: 'bs-BA',
  HR: 'hr-HR',
  SRB: 'sr-RS',
  CG: 'sr-ME',
  MKD: 'mk-MK',
  SLO: 'sl-SI',
  ENG: 'en-US',
};

export default function LocalizedDate({ value, timezone = 'Europe/Sarajevo' }: { value: string; timezone?: string }) {
  const { language } = useLanguage();

  try {
    // Event timestamps without an explicit offset are interpreted as local event time.
    const hasTimezone = /Z$|[+-]\\d{2}:?\\d{2}$/.test(value);
    const date = new Date(hasTimezone ? value : value + (timezone === 'Europe/Sarajevo' ? '+01:00' : 'Z'));
    if (Number.isNaN(date.getTime())) return <>{value}</>;

    return <>{date.toLocaleString(locales[language] || 'bs-BA', {
      timeZone: timezone,
      dateStyle: 'medium',
      timeStyle: 'short',
    })}</>;
  } catch {
    return <>{value}</>;
  }
}
