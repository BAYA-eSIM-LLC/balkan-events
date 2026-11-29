export const dynamic = 'force-dynamic';
import { EmptyState } from '@/components/ui';

export const metadata = { title: 'Gradovi · BALKAN EVENTS' };

export default async function CitiesPage() {
  let cities: any[] = [];
  try {
    const res = await fetch(`${process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || '/api'}/locations/cities?limit=50`, { next: { revalidate: 60 } });
    if (res.ok) cities = await res.json();
  } catch {}
  return (
    <div className="min-h-screen bg-[#fff5eb] pb-8 pt-20 text-[#191923]">
      <div className="mx-auto max-w-6xl px-5">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Gradovi</h1>
        <p className="mt-1 text-[#81766f]">Pronađi događaje u svom gradu.</p>
        {cities.length === 0 ? (
          <div className="mt-10"><EmptyState title="Nema gradova" description="Katalog se učitava ili API nije dostupan." /></div>
        ) : (
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cities.map(c => (
              <a key={c.id} href={`/search?city=${encodeURIComponent(c.name)}`} className="rounded-2xl border border-[#eadfd6] bg-white px-5 py-4 text-[#191923] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                {c.name}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
