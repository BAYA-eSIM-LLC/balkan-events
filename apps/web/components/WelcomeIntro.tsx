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
          <div className="be-welcome-panel">
            <div className="be-welcome-brand" aria-label="BALKAN EVENTS">
              <span className="be-welcome-brand-mark">B</span>
              <span className="be-welcome-brand-name">BALKAN <strong>EVENTS</strong></span>
            </div>

            <div className="be-welcome-visual" aria-label="Pregled BALKAN EVENTS platforme">
              <div className="be-welcome-glow" />
              <div className="be-welcome-float be-welcome-float-top">
                <span>●</span> DOGAĐAJI U REGIJI
              </div>
              <div className="be-welcome-phone">
                <div className="be-welcome-phone-frame">
                  <div className="be-welcome-phone-camera" />
                  <div className="be-welcome-phone-screen">
                    <div className="be-welcome-phone-header">
                      <span>BALKAN<br /><strong>EVENTS</strong></span>
                      <span className="be-welcome-phone-search">⌕</span>
                    </div>
                    <div className="be-welcome-phone-photo">
                      <img src="/hero-festival.jpg" alt="Koncertna atmosfera i publika" fetchPriority="high" />
                      <div className="be-welcome-phone-photo-shade" />
                      <div className="be-welcome-phone-caption">
                        <small>DOŽIVI VIŠE</small>
                        <strong>Najbolji događaji<br />na jednom mjestu.</strong>
                      </div>
                    </div>
                    <div className="be-welcome-phone-categories">
                      <span><b>♫</b> Muzika</span>
                      <span><b>◈</b> Kultura</span>
                      <span><b>⚽</b> Sport</span>
                    </div>
                    <div className="be-welcome-phone-dots"><i /><i /><i /></div>
                    <div className="be-welcome-phone-accent" />
                  </div>
                </div>
              </div>
              <div className="be-welcome-float be-welcome-float-bottom">
                <span>✓</span> JEDNOSTAVNA KUPOVINA ULAZNICA
              </div>
            </div>

            <div className="be-welcome-copy">
              <p className="be-welcome-kicker">VAŠ SVIJET DOGAĐAJA</p>
              <h1>Dobro došli<br />u Balkan <em>Events</em></h1>
              <span className="be-welcome-underline" />
              <p className="be-welcome-description">
                Vaša platforma za otkrivanje, rezervaciju i kupovinu ulaznica za najbolje događaje u regionu.
              </p>
              <button
                type="button"
                className="be-welcome-continue"
                onClick={continueToWebsite}
                aria-label="Nastavi na BALKAN EVENTS web stranicu"
              >
                Nastavi <span aria-hidden="true">→</span>
              </button>
              <p className="be-welcome-footnote">OTKRIJ. REZERVIŠI. DOŽIVI.</p>
            </div>
          </div>
        </section>
      )}
      <style jsx global>{`
        .be-welcome-overlay {
          position:fixed; inset:0; z-index:10000; display:none; overflow-x:hidden; overflow-y:auto;
          background:linear-gradient(180deg,#f4f4f2 0%,#fff 57%,#fff 100%); isolation:isolate;
          -webkit-overflow-scrolling:touch;
        }
        .be-welcome-panel {
          box-sizing:border-box; width:min(100%,520px); min-height:100svh; margin:0 auto;
          display:flex; flex-direction:column; align-items:center; padding:clamp(20px,3.2svh,34px) 26px max(26px,env(safe-area-inset-bottom));
        }
        .be-welcome-brand { display:flex; align-items:center; gap:10px; align-self:flex-start; }
        .be-welcome-brand-mark { display:grid; width:38px; height:38px; place-items:center; border-radius:11px; background:#e6532f; color:white; font-size:23px; font-weight:950; box-shadow:0 6px 16px #e6532f35; }
        .be-welcome-brand-name { display:flex; flex-direction:column; color:#171923; font-size:15px; font-weight:950; line-height:.9; letter-spacing:-.045em; }
        .be-welcome-brand-name strong { color:#e6532f; }
        .be-welcome-visual { position:relative; display:grid; width:100%; height:clamp(275px,43svh,390px); flex:0 0 auto; place-items:center; margin:10px auto 2px; isolation:isolate; }
        .be-welcome-glow { position:absolute; width:82%; height:77%; border-radius:50%; background:radial-gradient(ellipse,#f4d6c5 0%,#f8e8df 48%,#f8e8df00 75%); filter:blur(9px); }
        .be-welcome-phone { position:relative; z-index:1; width:clamp(178px,53vw,226px); height:92%; max-height:365px; padding:7px; border:2px solid #424149; border-radius:34px; background:linear-gradient(145deg,#34333b,#08090e 48%,#3e3b42); box-shadow:16px 24px 35px #211b1c38,-5px -4px 12px #fff; transform:rotate(-6deg); }
        .be-welcome-phone-frame { position:relative; width:100%; height:100%; overflow:hidden; border:1px solid #77747a; border-radius:27px; background:#fff; }
        .be-welcome-phone-camera { position:absolute; z-index:3; top:7px; left:50%; width:62px; height:17px; border-radius:20px; background:#08090d; transform:translateX(-50%); }
        .be-welcome-phone-screen { position:absolute; inset:0; display:flex; flex-direction:column; overflow:hidden; background:#fff; }
        .be-welcome-phone-header { display:flex; min-height:54px; align-items:center; justify-content:space-between; padding:18px 12px 6px; color:#191923; font-size:11px; font-weight:950; line-height:.9; letter-spacing:-.04em; }
        .be-welcome-phone-header strong { color:#e6532f; }
        .be-welcome-phone-search { font-size:25px; font-weight:700; }
        .be-welcome-phone-photo { position:relative; min-height:0; flex:1 1 auto; overflow:hidden; background:#23152e; }
        .be-welcome-phone-photo img { display:block; width:100%; height:100%; object-fit:cover; object-position:center; }
        .be-welcome-phone-photo-shade { position:absolute; inset:0; background:linear-gradient(180deg,#100c1a00 30%,#100c1aaf 100%); }
        .be-welcome-phone-caption { position:absolute; right:12px; bottom:14px; left:12px; display:flex; flex-direction:column; gap:5px; color:#fff; }
        .be-welcome-phone-caption small { color:#ffb49d; font-size:7px; font-weight:950; letter-spacing:.16em; }
        .be-welcome-phone-caption strong { font-size:17px; font-weight:950; line-height:1.05; letter-spacing:-.04em; }
        .be-welcome-phone-categories { display:grid; grid-template-columns:repeat(3,1fr); gap:5px; padding:9px 8px 6px; }
        .be-welcome-phone-categories span { display:flex; min-height:39px; flex-direction:column; align-items:center; justify-content:center; gap:2px; border:1px solid #f0e8e3; border-radius:8px; background:#fffaf6; color:#55505a; font-size:7px; font-weight:800; }
        .be-welcome-phone-categories b { color:#e6532f; font-size:15px; line-height:1; }
        .be-welcome-phone-dots { display:flex; justify-content:center; gap:5px; padding:4px 0 10px; }
        .be-welcome-phone-dots i { width:5px; height:5px; border-radius:50%; background:#d8c7bf; }
        .be-welcome-phone-dots i:first-child { background:#e6532f; }
        .be-welcome-phone-accent { height:7px; flex:0 0 auto; background:linear-gradient(90deg,#f49a26,#e6532f); }
        .be-welcome-float { position:absolute; z-index:2; display:flex; align-items:center; gap:7px; border:1px solid #fff; border-radius:999px; background:#ffffffed; padding:9px 12px; color:#625b5b; font-size:8px; font-weight:950; letter-spacing:.06em; box-shadow:0 7px 20px #34231a12; white-space:nowrap; }
        .be-welcome-float span { color:#e6532f; font-size:11px; }
        .be-welcome-float-top { top:12%; right:0; }
        .be-welcome-float-bottom { bottom:8%; left:0; }
        .be-welcome-copy { display:flex; width:100%; flex-direction:column; align-items:center; text-align:center; }
        .be-welcome-kicker { margin:4px 0 8px; color:#b95a3d; font-size:9px; font-weight:950; letter-spacing:.2em; }
        .be-welcome-copy h1 { margin:0; color:#171923; font-size:clamp(2rem,8.5vw,2.75rem); font-weight:950; line-height:.98; letter-spacing:-.065em; }
        .be-welcome-copy h1 em { color:#e6532f; font-style:normal; }
        .be-welcome-underline { display:block; width:112px; height:5px; margin:10px auto 0; border-radius:50%; background:#ed8b43; transform:rotate(-2deg); }
        .be-welcome-description { max-width:370px; margin:15px auto 0; color:#6e6870; font-size:14px; line-height:1.55; }
        .be-welcome-continue { display:flex; width:100%; max-width:360px; min-height:58px; align-items:center; justify-content:center; gap:20px; margin:21px auto 0; border:0; border-radius:999px; background:linear-gradient(105deg,#f28b16,#e6532f); color:white; font-size:18px; font-weight:900; box-shadow:0 10px 22px #e6532f35; cursor:pointer; -webkit-tap-highlight-color:transparent; transition:transform .18s ease,filter .18s ease; }
        .be-welcome-continue span { font-size:25px; line-height:1; }
        .be-welcome-continue:active { transform:scale(.985); filter:brightness(.96); }
        .be-welcome-continue:focus-visible { outline:3px solid #191923; outline-offset:4px; }
        .be-welcome-footnote { margin-top:15px; color:#aaa0a0; font-size:8px; font-weight:900; letter-spacing:.2em; }
        @media (max-height:740px) and (max-width:767px) {
          .be-welcome-panel { padding-top:14px; }
          .be-welcome-visual { height:34svh; min-height:225px; }
          .be-welcome-description { margin-top:10px; font-size:13px; }
          .be-welcome-continue { min-height:52px; margin-top:14px; }
          .be-welcome-footnote { margin-top:9px; }
        }
        @media (max-width:360px) {
          .be-welcome-panel { padding-inline:20px; }
          .be-welcome-visual { height:36svh; }
          .be-welcome-float { font-size:7px; padding:8px 9px; }
        }
        @media (max-width:767px) { .be-welcome-overlay { display:block; } }
        @media (prefers-reduced-motion:no-preference) {
          .be-welcome-phone { animation:bePhoneEnter .55s cubic-bezier(.2,.8,.2,1) both; }
          @keyframes bePhoneEnter { from { opacity:0; transform:translateY(12px) rotate(-3deg); } to { opacity:1; transform:rotate(-6deg); } }
        }
      `}</style>
    </>
  );
}
