'use client';

import { useState } from 'react';

export default function SearchResultImage({ src, title }: { src?: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  const imageSrc = typeof src === 'string' ? src.trim() : '';

  if (!imageSrc || failed) {
    return (
      <span className="be-c-search-result-placeholder" role="img" aria-label={title}>
        <strong>BE</strong>
        <small>BALKAN EVENTS</small>
      </span>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={title}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
