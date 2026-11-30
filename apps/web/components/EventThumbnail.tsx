'use client';

import { useState } from 'react';

function resolveImageUrl(value: string) {
  const src = value.trim();
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  // Media paths returned by the API are public site paths (for example /uploads/...),
  // not API routes. Keep root-relative paths rooted at the website.
  if (src.startsWith('/')) return src;
  return `/${src.replace(/^\/+/, '')}`;
}

export default function EventThumbnail({ src, title }: { src?: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  const imageUrl = src ? resolveImageUrl(src) : '';
  if (!imageUrl || failed) {
    return <span className="be-c-search-result-placeholder" aria-label={title}>
      <span aria-hidden="true">BE</span>
    </span>;
  }
  return <img src={imageUrl} alt={title} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
