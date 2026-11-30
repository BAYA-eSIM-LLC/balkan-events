'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

type IntroState = 'checking' | 'welcome' | 'site';
const STORAGE_KEY = 'balkan-events-welcome-dismissed';

function WelcomeIllustration() {
  return (
    <svg className="be-welcome-dancers" viewBox="0 0 720 760" role="img" aria-label="Ilustracija prijatelja koji plešu i uživaju u muzici">
      <path d="M0 535 Q180 420 360 500 T720 490 V760 H0Z" fill="#f8e4cc" />
      <path d="M110 610 Q360 525 610 610" fill="none" stroke="#f3c99f" strokeWidth="95" strokeLinecap="round" />
      <ellipse cx="225" cy="675" rx="105" ry="13" fill="#d9c9b6" opacity=".65" />
      <ellipse cx="505" cy="675" rx="110" ry="13" fill="#d9c9b6" opacity=".65" />
      <g>
        <path d="M170 455 L135 625 M255 455 L285 625" stroke="#293137" strokeWidth="55" strokeLinecap="round" />
        <path d="M125 630 Q92 635 83 660 H170 Q184 648 164 632Z M278 630 Q310 638 322 660 H237 Q224 646 245 632Z" fill="#171717" />
        <path d="M212 290 L212 480" stroke="#df9450" strokeWidth="92" strokeLinecap="round" />
        <path d="M182 345 L105 410 L72 365 M240 350 L295 290 L315 190" stroke="#df9450" strokeWidth="43" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="315" cy="175" r="28" fill="#e6a071" />
        <path d="M160 185 Q158 105 230 112 Q288 115 280 190 L268 250 H165Z" fill="#4a261b" />
        <circle cx="215" cy="218" r="62" fill="#e9aa7e" />
        <path d="M158 205 Q165 125 235 151 Q270 160 273 206 Q247 185 224 181 Q193 213 158 205Z" fill="#4a261b" />
        <path d="M165 185 Q145 188 149 250 M265 185 Q286 195 280 250" stroke="#171717" strokeWidth="22" fill="none" strokeLinecap="round" />
        <path d="M194 225 Q205 213 216 225 M232 225 Q244 213 254 225" stroke="#27201d" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M202 250 Q224 271 248 248" stroke="#8d3d32" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="181" cy="243" r="9" fill="#e98a76" opacity=".7" />
      </g>
      <g>
        <path d="M445 450 L405 625 M535 450 L585 595" stroke="#c6a98b" strokeWidth="56" strokeLinecap="round" />
        <path d="M397 630 Q360 635 354 660 H445 Q457 646 432 632Z M577 600 Q616 594 642 622 L654 644 H565 Q553 628 577 600Z" fill="#171717" />
        <path d="M490 285 L490 475" stroke="#273139" strokeWidth="96" strokeLinecap="round" />
        <path d="M458 335 L390 365 L355 300 M525 330 L588 275 L610 175" stroke="#273139" strokeWidth="44" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="611" cy="160" r="28" fill="#9d6544" />
        <circle cx="490" cy="215" r="63" fill="#8c5438" />
        <path d="M426 215 Q415 133 485 125 Q553 118 558 191 Q532 162 505 169 Q475 201 426 215Z" fill="#17110f" />
        <circle cx="550" cy="137" r="43" fill="#17110f" />
        <circle cx="550" cy="137" r="13" fill="#e2a04d" />
        <path d="M466 220 Q477 209 488 221 M508 220 Q520 208 531 220" stroke="#271c18" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M473 247 Q496 267 520 245" stroke="#71372d" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="455" cy="240" r="9" fill="#d77e68" opacity=".7" />
      </g>
      <g fill="#d68b4a" opacity=".85">
        <text x="70" y="275" fontSize="65">♫</text><text x="335" y="115" fontSize="58">♫</text>
      </g>
      <text x="635" y="390" fontSize="55" fill="#293137">♫</text>
      <g fill="#d68b4a"><circle cx="330" cy="360" r="7"/><circle cx="350" cy="390" r="6"/><circle cx="110" cy="490" r="6"/><circle cx="600" cy="485" r="7"/></g>
    </svg>
  );
}

export default function PortalWelcome() {
  const pathname = usePathname();
  const [state, setState] = useState<IntroState>('checking');

  useEffect(() => {
    if (pathname !== '/') return;
    try {
      setState(window.sessionStorage.getItem(STORAGE_KEY) === '1' ? 'site' : 'welcome');
    } catch {
      setState('welcome');
    }
  }, [pathname]);

  function continueToPortal() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Continue normally if browser storage is unavailable.
    }
    setState('site');
  }

  if (pathname !== '/' || state === 'site') return null;

  return (
    <div className="be-welcome-overlay" role="dialog" aria-modal="true" aria-label="Dobro došli u Balkan Events">
      <div className="be-welcome-screen">
        <header className="be-welcome-brand" aria-label="Balkan Events">
          <span>BALKAN</span> <strong>EVENTS</strong>
        </header>
        <div className="be-welcome-art">
          <WelcomeIllustration />
        </div>
        <nav className="be-welcome-categories" aria-label="Kategorije događaja">
          <div className="is-active"><span>♫</span><b>Koncerti</b></div>
          <div><span>♧</span><b>Predstave</b></div>
          <div><span>⚽</span><b>Sport</b></div>
          <div><span>☆</span><b>Festivali</b></div>
        </nav>
        <h1 className="be-welcome-headline">Sve što se događa,<br /><span>na jednom mjestu</span></h1>
        <button className="be-welcome-continue" type="button" onClick={continueToPortal}>
          Nastavi <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
