'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { authFetch } from '@/lib/auth';
import { T } from '@/lib/i18n';

export default function Profile() {
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const changePw = async () => {
    const token = localStorage.getItem('token');
    try {
      const r = await fetch((process.env.NEXT_PUBLIC_API_URL || '/api') + '/me/password', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ current_password: curPw, new_password: newPw }),
      });
      const d = await r.json();
      setPwMsg(r.ok ? 'Lozinka promijenjena.' : (d.detail || 'Greška'));
    } catch { setPwMsg('Greška'); }
  };
  const [user, setUser] = useState<any>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        // Use the same authenticated endpoint as the site header, including token refresh.
        const response = await authFetch('/me');
        if (!response.ok) {
          if (response.status === 401) throw new Error('Sesija je istekla. Prijavi se ponovo.');
          throw new Error(`Profil nije dostupan (HTTP ${response.status}).`);
        }
        const data = await response.json();
        if (active) setUser(data);
      } catch (error) {
        if (active) setErr(error instanceof Error ? error.message : 'Ne mogu učitati profil');
      }
    }
    loadProfile();
    return () => { active = false; };
  }, []);

  if (err) return (
    <div className="min-h-screen bg-[#F2EBE4] flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-600">{err}</p>
        <Link href="/login" className="mt-4 inline-block text-[#B95A3D]">Prijavi se</Link>
      </div>
    </div>
  );
  if (!user) return <div className="min-h-screen bg-[#F2EBE4] flex items-center justify-center">Učitavanje...</div>;

  return (
    <div className="min-h-screen bg-[#F2EBE4]">
      <div className="bg-white border-b border-[#E8DED5] text-[#211B17] py-8">
        <div className="max-w-3xl mx-auto px-5">
          <h1 className="text-3xl font-display font-semibold"><T k="myProfile"/></h1>
          <p className="text-[#70645C] mt-1">{user.email}</p>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-5 py-8 space-y-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-black/5">
          <p className="text-sm text-gray-500"><T k="name"/></p>
          <p className="font-medium">{user.full_name || user.name || '—'}</p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-black/5">
          <p className="text-sm text-gray-500"><T k="email"/></p>
          <p className="font-medium">{user.email}</p>
        </div>
        <Link href="/my-tickets" className="block bg-white rounded-2xl p-6 shadow-sm border border-black/5 hover:border-[#B95A3D]/30">
          <p className="font-medium"><T k="myTickets"/></p>
          <p className="text-sm text-gray-500 mt-1"><T k="viewTickets"/></p>
        </Link>
        <Link href="/wallet" className="block bg-white rounded-2xl p-6 shadow-sm border border-black/5 hover:border-[#B95A3D]/30">
          <p className="font-medium"><T k="wallet"/></p>
          <p className="text-sm text-gray-500 mt-1"><T k="walletOverview"/></p>
        </Link>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-black/5">
          <p className="font-medium mb-3"><T k="changePassword"/></p>
          <input type="password" value={curPw} onChange={e => setCurPw(e.target.value)} placeholder="Trenutna lozinka" className="w-full border rounded-lg px-3 py-2 mb-2 text-sm" />
          <input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="Nova lozinka" className="w-full border rounded-lg px-3 py-2 mb-2 text-sm" />
          <button onClick={changePw} className="bg-[#B95A3D] text-white px-4 py-2 rounded-lg text-sm"><T k="save"/></button>
          {pwMsg && <p className="text-sm mt-2">{pwMsg}</p>}
        </div>
      </div>
    </div>
  );
}
