'use client';

import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

function resolveImageUrl(value: string) {
  const src = value.trim();
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  if (src.startsWith('/api/')) return src;
  if (src.startsWith('/')) return `${API}${src}`;
  return `${API}/${src.replace(/^\/+/, '')}`;
}

export default function EventThumbnail({ src, title }: { src?: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  const imageUrl = src ? resolveImageUrl(src) : '';
  if (!imageUrl || failed) {
    return <span className="be-c-search-result-placeholder" aria-label={title}>
      <span aria-hidden="true">BE</span>
    </span>;
  }
  return <img src={imageUrl} alt={title} loading="lazy" onError={() => setFailed(true)} />;
}
