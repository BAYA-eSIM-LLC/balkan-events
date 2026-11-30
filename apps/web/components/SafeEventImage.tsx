'use client';

import { useState } from 'react';

type Props = {
  src?: string | null;
  title: string;
  loading?: 'eager' | 'lazy';
};

export default function SafeEventImage({ src, title, loading = 'lazy' }: Props) {
  const [failed, setFailed] = useState(!src);
  const validSrc = typeof src === 'string' && /^(https?:\/\/|\/)/i.test(src.trim());

  return (
    <div className={`be-safe-event-image${failed || !validSrc ? ' is-fallback' : ''}`} aria-label={title}>
      {validSrc && !failed ? (
        <img
          src={src as string}
          alt={title}
          loading={loading}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="be-event-image-fallback" role="img" aria-label={`Fotografija za događaj: ${title}`}>
          <span className="be-event-fallback-mark">B</span>
          <strong>{title}</strong>
          <small>BALKAN EVENTS</small>
        </div>
      )}
    </div>
  );
}
