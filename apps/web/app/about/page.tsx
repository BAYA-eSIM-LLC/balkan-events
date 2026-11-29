'use client';
import { useLanguage } from '@/components/LanguageProvider';

export default function About() {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-6">{t('aboutTitle')}</h1>
      <p className="text-zinc-600 leading-relaxed">{t('aboutDescription')}</p>
      <p className="mt-4 text-zinc-600 leading-relaxed">{t('aboutPending')}</p>
    </div>
  );
}
