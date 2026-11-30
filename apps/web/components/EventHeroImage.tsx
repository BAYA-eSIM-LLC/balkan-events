'use client';
import { useState } from 'react';

export default function EventHeroImage({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return <div className="be-c-event-image be-c-event-image-fallback" role="img" aria-label={title}><span>BALKAN EVENTS</span><strong>{title}</strong></div>;
  return <div className="be-c-event-image"><img src={src} alt="" loading="eager" onError={() => setFailed(true)} /></div>;
}
