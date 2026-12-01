'use client';

import { useEffect, useState } from 'react';

const DEMO_EVENT_IMAGES: Array<{ match: RegExp; url: string }> = [
  {
    match: /nocna gradska utrka|night run|5k/i,
    url: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=640&h=640&q=82',
  },
  {
    match: /zimski akusticni koncert|akusticni koncert/i,
    url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=640&h=640&q=82',
  },
  {
    match: /balkan winter fest|winter fest/i,
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=640&h=640&q=82',
  },
  {
    match: /izlozba lica balkana|lica balkana|izlozba/i,
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=640&h=640&q=82',
  },
  {
    match: /komedija komsije|komedija|stand.?up/i,
    url: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=640&h=640&q=82',
  },
  {
    match: /docek nove godine|orange night|new year/i,
    url: 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=640&h=640&q=82',
  },
];

function resolveImageUrl(value: string) {
  const src = value.trim();
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  // Media paths returned by the API are public site paths, not API routes.
  if (src.startsWith('/')) return src;
  return `/${src.replace(/^\\/+/, '')}`;
}

function getDemoImage(title: string) {
  const normalizedTitle = title.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
  return DEMO_EVENT_IMAGES.find((item) => item.match.test(normalizedTitle))?.url || '';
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
  const isDemoEvent = /^demo\\b/i.test(title.trim());
  const categoryImage = isDemoEvent ? getDemoImage(title) : '';
  const apiImage = src ? resolveImageUrl(src) : '';
  // Demo cards use their category-specific photo first. The API's demo image_url
  // can point to the same generic branded placeholder for every event.
  const primaryImage = categoryImage || apiImage;
  const secondaryImage = categoryImage && apiImage && apiImage !== categoryImage ? apiImage : '';
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedSecondary, setFailedSecondary] = useState(false);

  useEffect(() => {
    setFailedPrimary(false);
    setFailedSecondary(false);
  }, [src, title]);

  const image = !failedPrimary
    ? primaryImage
    : secondaryImage && !failedSecondary
      ? secondaryImage
      : '';

  if (!image) return <ThumbnailFallback title={title} />;

  return (
    <img
      src={image}
      alt={title}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!failedPrimary) setFailedPrimary(true);
        else setFailedSecondary(true);
      }}
    />
  );
}
