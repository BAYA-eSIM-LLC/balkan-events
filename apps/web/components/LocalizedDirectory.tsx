'use client';

import { useLanguage } from '@/components/LanguageProvider';

export function DirectoryIntro({ type }: { type: 'cities' | 'categories' }) {
  const { t } = useLanguage();
  const isCities = type === 'cities';
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t(isCities ? 'cities' : 'categories')}</h1>
      <p className="mt-1 text-[#81766f]">{t(isCities ? 'citiesIntro' : 'categoriesIntro')}</p>
    </>
  );
}

export function DirectoryEmptyState() {
  const { t } = useLanguage();
  return (
    <div className="mt-10 rounded-2xl border border-[#eadfd6] bg-white p-8 text-center">
      <h2 className="font-semibold text-[#191923]">{t('noCategories')}</h2>
      <p className="mt-2 text-sm text-[#81766f]">{t('catalogUnavailable')}</p>
    </div>
  );
}
