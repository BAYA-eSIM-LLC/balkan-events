'use client';
import { useLanguage } from '@/components/LanguageProvider';

export default function TicketConditions() {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-6">{t('ticketConditionsTitle')}</h1>
      <p className="text-zinc-600 leading-relaxed">{t('ticketConditionsText')}</p>
      <p className="mt-4 text-sm text-zinc-500">{t('contactLabel')} support@balkanevents.org</p>
    </div>
  );
}
