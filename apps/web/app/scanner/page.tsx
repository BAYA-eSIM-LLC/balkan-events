'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

type ScanResult = {
  valid?: boolean;
  already_used?: boolean;
  message?: string;
  event?: string;
  ticket_type?: string;
  used_at?: string;
};

export default function ScannerPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const busyRef = useRef(false);
  const lastScanRef = useRef({ code: '', at: 0 });

  const validate = useCallback(async (rawCode: string, force = false) => {
    const cleanCode = rawCode.trim();
    if (!cleanCode || busyRef.current) return;
    const now = Date.now();
    if (!force && lastScanRef.current.code === cleanCode && now - lastScanRef.current.at < 2500) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setResult({ valid: false, message: 'Prijavite se računom ovlaštenog skenera.' });
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setResult(null);
    lastScanRef.current = { code: cleanCode, at: now };
    try {
      const response = await fetch(`${API}/check-in/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: cleanCode }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setResult({ valid: false, message: data.detail || 'Provjera ulaznice nije uspjela.' });
      } else {
        setResult(data);
      }
    } catch {
      setResult({ valid: false, message: 'Nema veze sa serverom. Ulaznica nije potvrđena.' });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Ovaj uređaj ne podržava pristup kameri.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' } },
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOn(true);
    } catch {
      setCameraError('Nije odobren pristup kameri. Možete unijeti kod ručno.');
    }
  };

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  }, []);

  useEffect(() => {
    if (!cameraOn || !videoRef.current) return;
    // The video element is mounted only after cameraOn becomes true.
    // Attach the already-open stream here so the preview reliably starts.
    if (streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {
        setCameraError('Pregled kamere nije moguće pokrenuti. Provjerite dozvole preglednika.');
      });
    }
    let active = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    const run = async () => {
      if (!('BarcodeDetector' in window)) {
        setCameraError('Automatsko očitavanje QR koda nije podržano u ovom pregledniku. Unesite kod ručno.');
        return;
      }
      const Detector = (window as any).BarcodeDetector;
      const detector = new Detector({ formats: ['qr_code'] });
      timer = setInterval(async () => {
        if (!active || !videoRef.current || busyRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          const value = codes?.[0]?.rawValue;
          if (value) {
            let ticketCode = value;
            try {
              const parsed = new URL(value);
              ticketCode = parsed.searchParams.get('code') || parsed.searchParams.get('ticket') || value;
            } catch {}
            await validate(ticketCode);
          }
        } catch {}
      }, 450);
    };
    void run();
    return () => {
      active = false;
      if (timer) clearInterval(timer);
    };
  }, [cameraOn, validate]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  const accepted = result?.valid === true;

  return (
    <main className="min-h-screen bg-[#f7f5f2] px-4 py-8 sm:py-12">
      <section className="mx-auto max-w-xl">
        <div className="mb-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#8F3D08]">BALKAN EVENTS · GATE CONTROL</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950">Kontrola ulaznica</h1>
          <p className="mt-2 text-sm text-zinc-600">Skenirajte QR kod ili unesite kod ulaznice. Svaka ulaznica može biti prihvaćena samo jednom.</p>
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-zinc-900">QR skener</h2>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">Online provjera</span>
          </div>

          <div className="mt-4">
            {cameraOn ? (
              <div className="overflow-hidden rounded-2xl bg-black">
                <video ref={videoRef} autoPlay playsInline muted className="aspect-[4/3] w-full object-cover" />
              </div>
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 text-center">
                <div className="text-4xl" aria-hidden="true">▦</div>
                <p className="mt-2 text-sm font-medium text-zinc-700">Kamera spremna za skeniranje</p>
                <p className="mt-1 text-xs text-zinc-500">Koristite zadnju kameru telefona</p>
              </div>
            )}
          </div>

          {cameraError && <p role="alert" className="mt-3 text-sm text-amber-700">{cameraError}</p>}
          <button
            type="button"
            onClick={cameraOn ? stopCamera : startCamera}
            className="mt-4 w-full rounded-xl bg-[#8F3D08] px-4 py-3 font-semibold text-white hover:bg-[#733006]"
          >
            {cameraOn ? 'Zaustavi kameru' : 'Pokreni kameru'}
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-zinc-400">
            <span className="h-px flex-1 bg-zinc-200" />
            ILI RUČNI UNOS
            <span className="h-px flex-1 bg-zinc-200" />
          </div>

          <form onSubmit={e => { e.preventDefault(); void validate(code, true); }} className="space-y-3">
            <label htmlFor="ticket-code" className="block text-sm font-medium text-zinc-800">Kod ulaznice</label>
            <input
              id="ticket-code"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="Unesite ili zalijepite QR kod"
              autoComplete="off"
              className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm outline-none focus:border-[#8F3D08] focus:ring-2 focus:ring-orange-100"
            />
            <button
              type="submit"
              disabled={!code.trim() || busy}
              className="w-full rounded-xl bg-zinc-900 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? 'Provjera u toku…' : 'Provjeri ulaznicu'}
            </button>
          </form>
        </div>

        {result && (
          <div role="status" aria-live="assertive" className={`mt-5 rounded-3xl border p-6 shadow-sm ${accepted ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'}`}>
            <div className="flex items-center gap-3">
              <span className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl font-bold ${accepted ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
                {accepted ? '✓' : '×'}
              </span>
              <div>
                <p className={`text-lg font-bold ${accepted ? 'text-emerald-900' : 'text-red-900'}`}>
                  {accepted ? 'ULAZ ODOBREN' : result.already_used ? 'ULAZNICA VEĆ ISKORIŠTENA' : 'ULAZ NIJE ODOBREN'}
                </p>
                <p className={`text-sm ${accepted ? 'text-emerald-800' : 'text-red-800'}`}>{result.message}</p>
              </div>
            </div>
            {result.event && <div className="mt-4 border-t border-black/10 pt-3 text-sm"><p className="text-xs opacity-60">Događaj</p><p className="font-semibold">{result.event}</p></div>}
            {result.ticket_type && <div className="mt-2 text-sm"><p className="text-xs opacity-60">Vrsta ulaznice</p><p className="font-semibold">{result.ticket_type}</p></div>}
            {result.used_at && <p className="mt-2 text-xs opacity-70">Vrijeme evidentiranja: {new Date(result.used_at).toLocaleString('bs-BA')}</p>}
          </div>
        )}
        <p className="mt-5 text-center text-xs text-zinc-500">Offline skeniranje nije omogućeno: server mora potvrditi ulaznicu prije odobravanja ulaza.</p>
      </section>
    </main>
  );
}
