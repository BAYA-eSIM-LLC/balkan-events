export const dynamic = 'force-dynamic';
import CitiesDirectory from '@/components/CitiesDirectory';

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
    <div className="min-h-screen bg-[#fff5eb] pb-[calc(180px+env(safe-area-inset-bottom))] pt-10 text-[#191923]">
      <CitiesDirectory cities={cities} />
    </div>
  );
}
