'use client';

import { useState } from 'react';

export default function EventHeroImage({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(!src);

  return (
    <div className="be-c-event-image">
      {failed || !src ? (
        <div className="be-c-event-image-fallback" role="img" aria-label={title}>
          <span className="be-event-fallback-mark" aria-hidden="true">BE</span>
          <strong>{title}</strong>
          <small>BALKAN EVENTS</small>
        </div>
      ) : (
        <img src={src} alt={title} loading="eager" referrerPolicy="strict-origin-when-cross-origin" onError={() => setFailed(true)} />
      )}
    </div>
  );
}
