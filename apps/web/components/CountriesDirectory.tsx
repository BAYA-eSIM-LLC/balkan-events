'use client';
import { useLanguage } from '@/components/LanguageProvider';

export default function CountriesDirectory({ countries }: { countries: any[] }) {
  const { t } = useLanguage();
  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-display font-bold mb-2">{t('countries')}</h1>
      <p className="text-gray-500 mb-8">{t('countryCatalog')}</p>
      {countries.length === 0 ? <p className="text-gray-400">{t('noCountryData')}</p> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {countries.map(c => (
            <div key={c.id} className="border rounded-xl px-4 py-3">
              <div className="font-medium">{c.name_en}</div>
              <div className="text-sm text-gray-500">{c.iso_alpha2} · {c.currency_code || '–'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
