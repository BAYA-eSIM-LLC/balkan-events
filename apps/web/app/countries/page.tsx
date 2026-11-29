export const dynamic = 'force-dynamic';
import CountriesDirectory from '@/components/CountriesDirectory';

export default async function CountriesPage() {
  let countries: any[] = [];
  try {
    const res = await fetch(`${process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || '/api'}/locations/countries`, { next: { revalidate: 60 } });
    if (res.ok) countries = await res.json();
  } catch {}
  return <CountriesDirectory countries={countries} />;
}
