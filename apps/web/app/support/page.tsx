'use client';
import { useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

export default function SupportPage() {
  const { t } = useLanguage();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('access_token');
    if (!token) { setError(t('loginToSend')); return; }
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/support/tickets?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) { setError(t('sendFailed')); return; }
      setSent(true);
    } catch {
      setError(t('sendError'));
    }
  }

  if (sent) return <p>{t("supportSent")}</p>;
  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">{t("supportTitle")}</h1>
      <form onSubmit={submit} className="space-y-3">
        <input value={subject} onChange={e => setSubject(e.target.value)} placeholder={t("subject")} required className="w-full border rounded px-3 py-2" />
        <textarea value={body} onChange={e => setBody(e.target.value)} placeholder={t("message")} required rows={5} className="w-full border rounded px-3 py-2" />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button type="submit" className="bg-brand-600 text-white px-4 py-2 rounded">{t("send")}</button>
      </form>
    </div>
  );
}
