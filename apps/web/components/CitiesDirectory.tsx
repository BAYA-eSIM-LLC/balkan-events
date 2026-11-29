'use client';

import { useLanguage } from '@/components/LanguageProvider';

type City = { id: number | string; name: string };

export default function CitiesDirectory({ cities }: { cities: City[] }) {
  const { t } = useLanguage();

  return (
    <section className="mx-auto w-full max-w-6xl px-5">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#191923] md:text-4xl">{t('cities')}</h1>
      <p className="mt-2 text-[#81766f]">{t('cityDescription')}</p>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {cities.map((city) => (
          <a
            key={city.id}
            href={`/search?city=${encodeURIComponent(city.name)}`}
            className="flex min-h-24 items-center justify-between rounded-2xl border border-[#eadfd6] bg-white px-5 py-4 text-[#191923] shadow-sm transition hover:-translate-y-0.5 hover:border-[#e6532f]/40 hover:shadow-md"
          >
            <span className="font-semibold">{city.name}</span>
            <span aria-hidden="true" className="text-xl text-[#c6532e]">↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}
