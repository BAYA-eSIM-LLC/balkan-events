'use client';

import { useEffect, useState } from 'react';

type IntroState = 'checking' | 'welcome' | 'site';

const STORAGE_KEY = 'balkan-events-welcome-dismissed';

export default function PortalWelcome() {
  const [state, setState] = useState<IntroState>('checking');

  useEffect(() => {
    try {
      setState(window.sessionStorage.getItem(STORAGE_KEY) === '1' ? 'site' : 'welcome');
    } catch {
      setState('welcome');
    }
  }, []);

  function continueToPortal() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // The button still works if browser storage is unavailable.
    }
    setState('site');
  }

  if (state === 'site') return null;

  return (
    <div className="be-welcome-overlay" role="dialog" aria-modal="true" aria-label="Dobro došli u Balkan Events">
      <div className="be-welcome-art">
        {state === 'welcome' && (
          <>
            <img
              className="be-welcome-image"
              src="/welcome-screen.jpg"
              alt="Dobro došli u Balkan Events. Vaša platforma za otkrivanje, rezervaciju i kupovinu ulaznica za najbolje događaje u regionu."
            />
            <button
              className="be-welcome-continue"
              type="button"
              onClick={continueToPortal}
              aria-label="Nastavi na BALKAN EVENTS portal"
            />
          </>
        )}
      </div>
    </div>
  );
}
