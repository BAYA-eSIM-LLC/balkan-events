'use client';

import { useLanguage } from '@/components/LanguageProvider';

type LegalPage = 'privacy' | 'terms' | 'refund';

export default function LegalPlaceholder({ page }: { page: LegalPage }) {
  const { t } = useLanguage();
  const titleKey = page === 'privacy' ? 'privacyTitle' : page === 'terms' ? 'termsTitle' : 'refundTitle';
  const textKey = page === 'privacy' ? 'privacyPending' : page === 'terms' ? 'termsPending' : 'refundPending';
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-6">{t(titleKey)}</h1>
      <p className="text-zinc-600 leading-relaxed">{t(textKey)}</p>
      <p className="mt-4 text-sm text-zinc-500">{t('contactLabel')} support@balkanevents.org</p>
    </div>
  );
}
