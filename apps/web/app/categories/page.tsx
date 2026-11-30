export const dynamic = 'force-dynamic';
import { EmptyState } from '@/components/ui';

export const metadata = { title: 'Kategorije · BALKAN EVENTS' };

export default async function CategoriesPage() {
  let cats: any[] = [];
  try {
    const res = await fetch(`${process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || '/api'}/categories`, { next: { revalidate: 60 } });
    if (res.ok) cats = await res.json();
  } catch {}
  return (
    <div className="min-h-screen bg-[#fff5eb] pb-8 pt-20 text-[#191923]">
      <div className="mx-auto max-w-6xl px-5">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Kategorije</h1>
        <p className="mt-1 text-[#81766f]">Istraži događaje po tipu.</p>
        {cats.length === 0 ? (
          <div className="mt-10"><EmptyState title="Nema kategorija" description="Katalog se učitava ili API nije dostupan." /></div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cats.map(c => (
              <a key={c.id} href={`/search?category=${encodeURIComponent(c.slug)}`} className="rounded-2xl border border-[#eadfd6] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <h3 className="font-semibold text-[#191923]">{c.name}</h3>
                <p className="mt-1 text-sm text-[#9b918b]">{c.slug}</p>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
