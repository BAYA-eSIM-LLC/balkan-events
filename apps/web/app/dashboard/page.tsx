'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';

export default function DashboardPage() {
  const { t } = useLanguage();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(r => r.ok ? r.json() : null).then(setUser);
  }, []);

  if (!user) return <div className="max-w-4xl mx-auto px-6 py-16 text-center text-gray-500">{t('dashboardLoginPrompt')}</div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-display font-bold mb-2">{t('dashboardGreeting')}, {user.full_name || user.email}</h1>
      <p className="text-gray-500 mb-8">{t('dashboardDescription')}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/tickets" className="p-6 bg-gray-50 rounded-2xl border hover:border-violet-300"><h3 className="font-semibold">{t('myTickets')}</h3><p className="text-sm text-gray-500 mt-1">{t('qrAndStatus')}</p></Link>
        <Link href="/profile" className="p-6 bg-gray-50 rounded-2xl border hover:border-violet-300"><h3 className="font-semibold">{t('profile')}</h3><p className="text-sm text-gray-500 mt-1">{t('profileSettings')}</p></Link>
        <Link href="/search" className="p-6 bg-gray-50 rounded-2xl border hover:border-violet-300"><h3 className="font-semibold">{t('findEvent')}</h3><p className="text-sm text-gray-500 mt-1">{t('searchAndFilters')}</p></Link>
      </div>
    </div>
  );
}
