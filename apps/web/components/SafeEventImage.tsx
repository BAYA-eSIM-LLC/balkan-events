'use client';

import { useEffect, useState } from 'react';

type Props = {
  src?: string | null;
  title: string;
  loading?: 'eager' | 'lazy';
};

const demoPhoto = (title: string): string | undefined => {
  const name = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (name.includes('utrka') || name.includes('maraton') || name.includes('race')) {
    return 'https://images.unsplash.com/photo-1771166446975-2e9e9a9cd3d0?auto=format&fit=crop&fm=jpg&q=82&w=1200';
  }
  if (name.includes('akustic') || name.includes('koncert')) {
    return 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('winter fest') || name.includes('festival')) {
    return 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('izlozb') || name.includes('galerij') || name.includes('lica balkana')) {
    return 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('komed') || name.includes('stand up') || name.includes('stand-up')) {
    return 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('docek') || name.includes('nova godina') || name.includes('new year')) {
    return 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=82';
  }
  return 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=82';
};

export default function SafeEventImage({ src, title, loading = 'lazy' }: Props) {
  const validSrc = typeof src === 'string' && (src.trim().startsWith('https://') || src.trim().startsWith('http://') || src.trim().startsWith('/'));
  const preferredSrc = validSrc ? src!.trim() : undefined;
  const isDemoEvent = /^demo\b/i.test(title.trim());
  const fallbackSrc = demoPhoto(title);
  const [failedPreferred, setFailedPreferred] = useState(false);
  const [failedFallback, setFailedFallback] = useState(false);

  useEffect(() => {
    setFailedPreferred(false);
    setFailedFallback(false);
  }, [src, title]);

  const imageSrc = isDemoEvent
    ? (!failedFallback ? fallbackSrc : undefined)
    : preferredSrc && !failedPreferred
      ? preferredSrc
      : !failedFallback ? fallbackSrc : undefined;

  return (
    <div className={'be-safe-event-image' + (!imageSrc ? ' is-fallback' : '')} aria-label={title}>
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={title}
          loading={loading}
          onError={() => {
            if (!isDemoEvent && preferredSrc && !failedPreferred) setFailedPreferred(true);
            else setFailedFallback(true);
          }}
        />
      ) : (
        <div className="be-event-image-fallback" role="img" aria-label={'Fotografija za događaj: ' + title}>
          <span className="be-event-fallback-mark">B</span>
          <strong>{title}</strong>
          <small>BALKAN EVENTS</small>
        </div>
      )}
    </div>
  );
}
