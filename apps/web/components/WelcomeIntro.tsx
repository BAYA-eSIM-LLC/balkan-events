'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'be-welcome-dismissed-v1';

export default function WelcomeIntro({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === '1') setVisible(false);
    } catch {
      // Keep the welcome screen available if browser storage is disabled.
    }
  }, []);

  function continueToWebsite() {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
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
              src="/welcome-screen.jpg"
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
    </>
  );
}
