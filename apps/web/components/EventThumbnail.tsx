'use client';

import { useState } from 'react';

function resolveImageUrl(value: string) {
  const src = value.trim();
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  // Media paths returned by the API are public site paths (for example /uploads/...),
  // not API routes. Keep root-relative paths rooted at the website.
  if (src.startsWith('/')) return src;
  return `/${src.replace(/^\\/+/, '')}`;
}

function ThumbnailFallback({ title }: { title: string }) {
  return (
    <span className="be-c-search-result-placeholder" role="img" aria-label={`Fotografija nije dostupna: ${title}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M14 17h36v30H14z" fill="none" stroke="currentColor" strokeWidth="1.7" opacity=".5" />
        <path d="m18 41 10-11 7 7 5-5 7 9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="25" r="3" fill="currentColor" opacity=".8" />
        <path d="M32 8v7m0 34v7M8 32h7m34 0h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity=".45" />
      </svg>
      <span className="be-c-search-result-placeholder-label">BALKAN EVENTS</span>
    </span>
  );
}

export default function EventThumbnail({ src, title }: { src?: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  const imageUrl = src ? resolveImageUrl(src) : '';
  if (!imageUrl || failed) return <ThumbnailFallback title={title} />;
  return <img src={imageUrl} alt={title} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
