'use client';

import { useState } from 'react';

export default function SearchResultImage({ src, title }: { src?: string | null; title: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="be-c-search-result-placeholder" role="img" aria-label={title}>
        <strong>BE</strong>
        <small>BALKAN EVENTS</small>
      </span>
    );
  }

  return <img src={src} alt={title} loading="lazy" onError={() => setFailed(true)} />;
}
