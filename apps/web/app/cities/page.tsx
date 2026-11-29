export const dynamic = 'force-dynamic';
import { EmptyState } from '@/components/ui';

export const metadata = { title: 'Gradovi · BALKAN EVENTS' };

const FALLBACK_CITIES = [
  'Sarajevo',
  'Banja Luka',
  'Zagreb',
  'Split',
  'Beograd',
  'Novi Sad',
  'Podgorica',
  'Ljubljana',
  'Berlin',
  'Beč',
  'Pariz',
  'Rim',
  'London',
];

type City = { id: number | string; name: string };

export default async function CitiesPage() {
  const api = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || '/api';
  let cities: City[] = [];

  // Prefer the canonical city catalog from the API.
  try {
    const res = await fetch(`${api}/locations/cities?limit=200`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) cities = data.filter((city) => city && typeof city.name === 'string' && city.name.trim());
    }
  } catch {
    // Continue with the public-event fallback below.
  }

  // If the locations table has not been seeded yet, derive available cities
  // from published events so the page remains useful without changing the DB.
  if (cities.length === 0) {
    try {
      const res = await fetch(`${api}/events?limit=100`, { cache: 'no-store' });
      if (res.ok) {
        const events = await res.json();
        if (Array.isArray(events)) {
          const names = [...new Set(events.map((event) => event?.city).filter((name): name is string => typeof name === 'string' && Boolean(name.trim())))];
          cities = names.sort((a, b) => a.localeCompare(b, 'bs')).map((name) => ({ id: name, name }));
        }
      }
    } catch {
      // Use the built-in regional starter catalog as a last-resort fallback.
    }
  }

  if (cities.length === 0) {
    cities = FALLBACK_CITIES.map((name) => ({ id: name, name }));
  }

  return (
    <div className="min-h-screen bg-[#fff5eb] pb-8 pt-20 text-[#191923]">
      <div className="mx-auto max-w-6xl px-5">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Gradovi</h1>
        <p className="mt-1 text-[#81766f]">Pronađi događaje u svom gradu.</p>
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
      </div>
    </div>
  );
}
