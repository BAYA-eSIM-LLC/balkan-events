'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const slides = [
  {
    title: <>Najbolji događaji.<em>Jedna ulaznica.</em></>,
    subtitle: 'Koncerti · Festivali · Sport · Kultura',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1800&q=85',
    href: '/search',
    action: 'Pronađi događaje',
  },
  {
    title: <>Tvoj grad.<em>Tvoja scena.</em></>,
    subtitle: 'Otkrij koncerte, festivale i događaje širom Balkana.',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1800&q=85',
    href: '/categories',
    action: 'Istraži kategorije',
  },
  {
    title: <>Doživi trenutke<em>koji se pamte.</em></>,
    subtitle: 'Pronađi svoje mjesto tamo gdje nastaju uspomene.',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1800&q=85',
    href: '/search',
    action: 'Pogledaj događaje',
  },
];

export default function HomeHeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setActive(value => (value + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  const slide = slides[active];
  return (
    <section className="be-v22-hero" aria-label="Izdvojeni događaji">
      <div className="be-v22-carousel">
        {slides.map((item, index) => (
          <div
            key={index}
            className={`be-v22-slide ${index === active ? 'is-active' : ''}`}
            style={{ backgroundImage: `linear-gradient(90deg,rgba(25,8,2,.78),rgba(25,8,2,.35) 58%,rgba(25,8,2,.12)),url("${item.image}")` }}
            aria-hidden={index !== active}
          />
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
