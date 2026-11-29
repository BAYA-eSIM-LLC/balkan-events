'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { EventItem } from '@/lib/api';

const BACKGROUNDS = [
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1800&q=85',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1800&q=85',
  'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1800&q=85',
];

export default function HomeHeroCarousel({ featured }: { featured?: EventItem }) {
  const [active, setActive] = useState(0);
  const slides = [
    { title: <>Uživaj u najboljim događajima na <em>Balkanu</em></>, subtitle: 'Koncerti · Festivali · Sport · Kultura', image: BACKGROUNDS[0], href: '/search', action: 'Pronađi događaje', badge: '-25%' },
    { title: <>Tvoj grad. <em>Tvoja scena.</em></>, subtitle: 'Otkrij koncerte, festivale i događaje u svojoj blizini.', image: BACKGROUNDS[1], href: '/categories', action: 'Istraži kategorije' },
    { title: <>{featured?.title || 'Novi doživljaji'} <em>te čekaju.</em></>, subtitle: featured ? [featured.city, featured.country].filter(Boolean).join(' · ') : 'Pronađi svoje mjesto tamo gdje nastaju uspomene.', image: featured?.image_url || BACKGROUNDS[2], href: featured ? `/events/${featured.slug}` : '/search', action: featured ? 'Pogledaj događaj' : 'Istraži događaje' },
  ];
  useEffect(() => {
    const timer = window.setInterval(() => setActive(value => (value + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);
  const slide = slides[active];
  return (
    <section className="be-v22-hero" aria-label="Izdvojeni događaji">
      <div className="be-v22-carousel">
        {slides.map((item, index) => (
          <div key={index} className={`be-v22-slide ${index === active ? 'is-active' : ''}`} style={{ backgroundImage: `linear-gradient(90deg,rgba(25,8,2,.88),rgba(25,8,2,.42) 58%,rgba(25,8,2,.12)),url("${item.image}")` }} aria-hidden={index !== active}>
            {item.badge && <span className="be-v22-sale-badge">{item.badge}</span>}
          </div>
        ))}
        <div className="be-v22-slide-copy" key={active}>
          <span className="be-v22-overline">BALKAN EVENTS · DOŽIVI UŽIVO</span>
          <h1>{slide.title}</h1>
          <p>{slide.subtitle}</p>
          <Link href={slide.href} className="be-v22-button">{slide.action}<span>↗</span></Link>
        </div>
        <div className="be-v22-carousel-controls">
          <button type="button" aria-label="Prethodni slajd" onClick={() => setActive(value => (value + slides.length - 1) % slides.length)}>‹</button>
          <div>{slides.map((_, index) => <button key={index} type="button" aria-label={`Slajd ${index + 1}`} aria-current={active === index ? 'true' : undefined} onClick={() => setActive(index)} />)}</div>
          <button type="button" aria-label="Sljedeći slajd" onClick={() => setActive(value => (value + 1) % slides.length)}>›</button>
        </div>
      </div>
    </section>
  );
}
