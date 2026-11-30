'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { authFetch, clearTokens, getAccessToken, getRefreshToken, setAdminTokens } from '@/lib/auth';
import { useLanguage } from '@/components/LanguageProvider';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

function TicketCard({ t }: { t: any }) {
  const { t: tr } = useLanguage();
  const [full, setFull] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [wallets, setWallets] = useState<any>(null);
  const [walletLoading, setWalletLoading] = useState<'apple' | 'google' | null>(null);
  const [walletError, setWalletError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(API + '/wallets/status')
      .then(r => r.ok ? r.json() : Promise.reject(new Error('Status Wallet usluga nije dostupan')))
      .then(data => { if (active) setWallets(data); })
      .catch(() => { if (active) setWallets({ apple: { configured: false }, google: { configured: false } }); });
    return () => { active = false; };
  }, []);

  async function addToAppleWallet() {
    setWalletError('');
    setWalletLoading('apple');
    try {
      const response = await authFetch(`/wallets/apple/${t.id}.pkpass`, { headers: { Accept: 'application/vnd.apple.pkpass' } });
      if (!response.ok) {
        const body = await response.text();
        throw new Error(body.slice(0, 220) || 'Apple Wallet trenutno nije dostupan.');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/vnd.apple.pkpass' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `balkan-events-${t.code}.pkpass`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      setWalletError(error instanceof Error ? error.message : 'Greška pri dodavanju u Apple Wallet.');
    } finally {
      setWalletLoading(null);
    }
  }

  async function addToGoogleWallet() {
    setWalletError('');
    setWalletLoading('google');
    try {
      const response = await authFetch(`/wallets/google/${t.id}/save-url`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.save_url) throw new Error(data.detail || 'Google Wallet trenutno nije dostupan.');
      window.location.assign(data.save_url);
    } catch (error) {
      setWalletError(error instanceof Error ? error.message : 'Greška pri dodavanju u Google Wallet.');
      setWalletLoading(null);
    }
  }

  async function downloadPdf() {
    setPdfError('');
    setPdfLoading(true);
    try {
      const response = await authFetch(`/tickets/${t.id}/pdf`, { headers: { Accept: 'application/pdf' } });
      if (!response.ok) throw new Error(tr('pdfDownloadError'));
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `balkan-events-ulaznica-${t.code}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      setPdfError(error instanceof Error ? error.message : tr('pdfDownloadError'));
    } finally {
      setPdfLoading(false);
    }
  }
  const status = t.order_status === 'paid' && !t.is_used ? tr('valid') : t.is_used ? tr('used') : t.order_status?.toUpperCase();
  const qrUrl = t.qr_png;
  const ticketUrl = `https://balkanevents.org/ticket/${t.code}`;
  const shareText = `🎫 Ulaznica: ${t.event_title}\n📅 ${t.start_at ? new Date(t.start_at).toLocaleDateString('hr') : ''}\n📍 ${t.venue_name || t.city}\n\nPrikaži QR kod na ulazu:\n${ticketUrl}`;

  return (
    <>
      <article className="bg-white text-[#191923] border border-black/5 rounded-3xl overflow-hidden shadow-xl">
        {t.event_image && <img src={t.event_image} alt="" className="w-full h-40 object-cover" />}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[#b66c3d] text-xs tracking-widest">{tr('ticket')}</p>
              <h2 className="text-xl font-bold mt-1">{t.event_title}</h2>
            </div>
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-800">{status}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-[#5d5652]">
            <div><span className="text-[#88817d]">{tr("date")}</span><p>{t.start_at ? new Date(t.start_at).toLocaleString('bs-BA') : '—'}</p></div>
            <div><span className="text-[#88817d]">{tr("location")}</span><p>{t.venue_name || t.city || '—'}</p></div>
            <div><span className="text-[#88817d]">{tr("ticketType")}</span><p>{t.ticket_type}</p></div>
            <div><span className="text-[#88817d]">{tr("number")}</span><p className="font-mono text-xs">{t.code}</p></div>
            <div><span className="text-[#88817d]">{tr("order")}</span><p>{t.reference}</p></div>
            <div><span className="text-[#88817d]">{tr("amount")}</span><p>{t.total_amount} {t.currency}</p></div>
          </div>
          <div className="mt-4 bg-white rounded-2xl p-4 flex justify-center">
            <img src={qrUrl} alt="QR" className="w-48 h-48" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          </div>

          <section className="mt-4 rounded-2xl border border-[#eadfd6] bg-[#fcf8f3] p-4">
            <p className="text-sm font-bold text-[#33251e] mb-3">Spremi ulaznicu u Wallet</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={addToAppleWallet} disabled={walletLoading !== null || !wallets?.apple?.configured || t.is_used || t.order_status !== 'paid'} className="rounded-xl bg-black px-3 py-3 text-sm font-semibold text-white disabled:opacity-45">
                {walletLoading === 'apple' ? 'Priprema…' : ' Apple Wallet'}
              </button>
              <button type="button" onClick={addToGoogleWallet} disabled={walletLoading !== null || !wallets?.google?.configured || t.is_used || t.order_status !== 'paid'} className="rounded-xl border border-[#d8d0c8] bg-white px-3 py-3 text-sm font-semibold text-[#24212a] disabled:opacity-45">
                {walletLoading === 'google' ? 'Priprema…' : 'Google Wallet'}
              </button>
            </div>
            {wallets && (!wallets.apple?.configured || !wallets.google?.configured) && <p className="mt-2 text-xs leading-5 text-[#766d66]">Wallet opcije će biti aktivirane nakon povezivanja službenih certifikata i pristupnih podataka.</p>}
            {walletError && <p role="alert" className="mt-2 break-words text-xs text-rose-700">{walletError}</p>}
          </section>

          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer" className="flex-1 bg-green-600 text-center rounded-xl py-2 text-sm text-white">WhatsApp</a>
            <a href={`https://t.me/share/url?url=${encodeURIComponent(ticketUrl)}&text=${encodeURIComponent(t.event_title)}`} target="_blank" rel="noreferrer" className="flex-1 bg-blue-500 text-center rounded-xl py-2 text-sm text-white">Telegram</a>
            <a href={`mailto:?subject=${encodeURIComponent('Ulaznica: ' + t.event_title)}&body=${encodeURIComponent(shareText)}`} className="flex-1 bg-zinc-600 text-center rounded-xl py-2 text-sm text-white">Email</a>
          </div>
          <div className="mt-2 flex gap-2">
            <button onClick={() => setFull(true)} className="flex-1 bg-white/10 hover:bg-white/15 rounded-xl py-2 text-sm">{tr("fullScreen")}</button>
            <button type="button" onClick={downloadPdf} disabled={pdfLoading} className="flex-1 bg-[#e98e4f] hover:bg-[#df8042] text-[#191923] text-center rounded-xl py-2 text-sm disabled:opacity-60">{pdfLoading ? tr("downloading") : tr("downloadPdf")}</button>
          </div>
          {pdfError && <p role="alert" className="mt-2 text-xs text-rose-700">{pdfError}</p>}
        </div>
      </article>
      {full && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-4" onClick={() => setFull(false)}>
          <img src={qrUrl} alt="QR" className="w-72 h-72 bg-white rounded-2xl p-4" />
          <p className="mt-4 text-white text-sm">{t.event_title} · {t.code}</p>
          <button className="mt-4 text-[#77716f] text-sm">{tr("close")}</button>
        </div>
      )}
    </>
  );
}

export default function MyTickets() {
  const { t } = useLanguage();
  const [tickets, setTickets] = useState<any[]>([]);
  const [needLogin, setNeedLogin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token') || '';
    if (!token) { setNeedLogin(true); setLoading(false); return; }
    authFetch('/me')
      .then(async profileResponse => {
        if (profileResponse.status === 401) { clearTokens(); setNeedLogin(true); return null; }
        if (!profileResponse.ok) throw new Error(t('ticketsLoadError'));
        const profile = await profileResponse.json();
        const role = String(profile?.role || '').toLowerCase().replace(/[^a-z]/g, '');
        if (role === 'admin' || role === 'superadmin') {
          const access = getAccessToken();
          if (access) setAdminTokens(access, getRefreshToken() || undefined);
          clearTokens();
          window.location.replace('/admin');
          return null;
        }
        const response = await authFetch('/payments/my-tickets');
        if (response.status === 401) { clearTokens(); setNeedLogin(true); return null; }
        if (!response.ok) throw new Error(t('ticketsLoadError'));
        return response.json();
      })
      .then(data => { if (Array.isArray(data)) setTickets(data); })
      .catch(e => setError(e instanceof Error ? e.message : t('ticketsLoadError')))
      .finally(() => setLoading(false));
  }, []);

  if (needLogin) {
    return (
      <div className="min-h-screen bg-[#f2ebe4] text-[#191923] p-6 flex items-center justify-center">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold mb-3">{t("myTickets")}</h1>
          <p className="text-[#77716f] mb-6">{t("loginToViewTickets")}</p>
          <Link href="/login?next=/my-tickets" className="inline-block bg-[#e98e4f] text-[#191923] px-6 py-3 rounded-xl font-semibold">{t("signIn")}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f2ebe4] text-[#191923] px-4 py-8">
      <div className="max-w-lg mx-auto">
        <div className="mb-6 flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">{t("myTickets")}</h1><Link href="/profile" className="text-sm text-[#a45c34]">{t("myProfile")}</Link></div>
        {loading && <p className="text-zinc-400">{t("loadingProfile")}</p>}
        {error && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-700">{error}</p>}
        <div className="space-y-6">
          {tickets.map(t => <TicketCard key={t.id} t={t} />)}
          {!loading && !error && tickets.length === 0 && <div className="rounded-2xl border border-black/5 bg-white p-6 text-center"><p className="text-[#191923]">{t("noPurchasedTickets")}</p><Link href="/search" className="mt-4 inline-block rounded-full bg-[#e98e4f] px-5 py-3 font-bold text-[#191923]">{t("findEvents")}</Link></div>}
        </div>
      </div>
    </div>
  );
}
