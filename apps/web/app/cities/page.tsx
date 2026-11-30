export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { fetchEvents } from '@/lib/api';

export const metadata = { title: 'Gradovi · BALKAN EVENTS' };

type CityRow = { id?: string | number; name: string };

export default async function CitiesPage() {
  let cities: CityRow[] = [];
  try {
    const base = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://api:8000';
    const response = await fetch(`${base}/locations/cities?limit=100`, { cache: 'no-store' });
    if (response.ok) {
      const payload = await response.json();
      const rows = Array.isArray(payload) ? payload : (payload.cities || payload.results || []);
      if (Array.isArray(rows)) {
        cities = rows
          .map((row: any) => typeof row === 'string' ? { name: row } : ({ id: row.id, name: row.name || row.city || '' }))
          .filter((row: CityRow) => row.name.trim());
      }
    }
  } catch {
    // Use cities from published events if the optional city catalogue endpoint is unavailable.
  }

  if (cities.length === 0) {
    const events = await fetchEvents('/events/upcoming');
    const unique = new Map<string, CityRow>();
    for (const event of events) {
      const name = (event.city || '').trim();
      if (!name) continue;
      const key = name.toLocaleLowerCase();
      if (!unique.has(key)) unique.set(key, { name });
    }
    cities = [...unique.values()].sort((a, b) => a.name.localeCompare(b.name, 'bs'));
  }

  if (cities.length === 0) cities = ['Banja Luka','Sarajevo','Mostar','Tuzla','Zenica','Bijeljina','Zagreb','Split','Dubrovnik','Rijeka','Beograd','Novi Sad','Niš','Podgorica','Skoplje','Ljubljana'].map(name => ({ name }));

  return (
    <div className="bg-[#F2EBE4] min-h-screen pt-20 pb-8">
      <div className="max-w-6xl mx-auto px-5">
        <h1 className="text-3xl md:text-4xl font-display font-extrabold text-[#191923]">Gradovi</h1>
        <p className="text-gray-500 mt-1">Pronađi događaje u svom gradu.</p>
        {cities.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-6 text-center text-gray-600">
            Trenutno nema gradova s objavljenim događajima.
          </div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {cities.map((city, index) => (
              <Link key={city.id ?? city.name} href={`/search?city=${encodeURIComponent(city.name)}`} className="bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100 hover:shadow-md hover:border-[#B95A3D]/30 transition text-[#191923]">
                {city.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
