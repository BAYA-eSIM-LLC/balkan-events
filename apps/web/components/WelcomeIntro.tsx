'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'be-welcome-dismissed-v1';

export default function WelcomeIntro({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(STORAGE_KEY) === '1') setVisible(false);
    } catch {
      // Keep the welcome screen available if browser storage is disabled.
    }
  }, []);

  function continueToWebsite() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // The current visit can still continue when storage is unavailable.
    }
    setVisible(false);
  }

  return (
    <>
      {children}
      {visible && (
        <section className="be-welcome-overlay" aria-label="Dobro došli u BALKAN EVENTS">
          <div className="be-welcome-art">
            <img
              src="/welcome-screen.webp"
              alt="BALKAN EVENTS — Dobro došli. Vaša platforma za otkrivanje, rezervaciju i kupovinu ulaznica za najbolje događaje u regionu."
              fetchPriority="high"
            />
            <button
              type="button"
              className="be-welcome-continue"
              onClick={continueToWebsite}
              aria-label="Nastavi na BALKAN EVENTS web stranicu"
            />
          </div>
        </section>
      )}
      <style jsx global>{`
        .be-welcome-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: none;
          overflow: hidden;
          background: #fff;
          isolation: isolate;
        }
        .be-welcome-art {
          position: absolute;
          top: 50%;
          left: 50%;
          width: min(100vw, 46.1538svh);
          max-height: 100svh;
          aspect-ratio: 240 / 520;
          transform: translate(-50%, -50%);
        }
        .be-welcome-art img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: fill;
        }
        .be-welcome-continue {
          position: absolute;
          top: 85%;
          left: 6.2%;
          width: 87.6%;
          height: 8.2%;
          border: 0;
          border-radius: 999px;
          background: transparent;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .be-welcome-continue:focus-visible {
          outline: 3px solid #14234a;
          outline-offset: 4px;
        }
        @media (max-width: 767px) {
          .be-welcome-overlay { display: block; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .be-welcome-art { animation: beWelcomeAppear .45s ease-out both; }
          @keyframes beWelcomeAppear {
            from { opacity: 0; transform: translate(-50%, -48%) scale(.985); }
            to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          }
        }
      `}</style>
    </>
  );
}
