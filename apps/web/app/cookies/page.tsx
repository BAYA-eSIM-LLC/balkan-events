'use client';
import { useLanguage } from '@/components/LanguageProvider';

export default function Cookies() {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-6">{t('cookiesTitle')}</h1>
      <p className="text-zinc-600 leading-relaxed">{t('cookiesText')}</p>
    </div>
  );
}
