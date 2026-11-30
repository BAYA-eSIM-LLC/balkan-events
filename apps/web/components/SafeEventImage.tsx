'use client';

import { useState } from 'react';

type Props = {
  src?: string | null;
  title: string;
  loading?: 'eager' | 'lazy';
};

// Licensed Unsplash photographs used only as illustrative artwork for demo events.
// Real organizer-uploaded event images always take precedence over these defaults.
const demoPhoto = (title: string): string | undefined => {
  const name = title.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
  if (name.includes('utrka') || name.includes('maraton') || name.includes('race')) {
    return 'https://images.unsplash.com/photo-1771166388723-7b418d91e734?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('akustic') || name.includes('koncert')) {
    return 'https://images.unsplash.com/photo-1768812186881-a3f67c81a228?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('winter fest') || name.includes('festival')) {
    return 'https://images.unsplash.com/photo-1769542300531-2f9bf965260c?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('izlozb') || name.includes('galerij') || name.includes('lica balkana')) {
    return 'https://images.unsplash.com/photo-1768366778536-f4e32064cc2c?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('komed') || name.includes('stand up') || name.includes('stand-up')) {
    return 'https://images.unsplash.com/photo-1618861297248-3438b3d9aae9?auto=format&fit=crop&w=1000&q=82';
  }
  if (name.includes('docek') || name.includes('nova godina') || name.includes('new year')) {
    return 'https://images.unsplash.com/photo-1768054483800-52d76206e9b8?auto=format&fit=crop&w=1000&q=82';
  }
  return undefined;
};

export default function SafeEventImage({ src, title, loading = 'lazy' }: Props) {
  const validSrc = typeof src === 'string' && /^(https?:\\/\\/|\\/)/i.test(src.trim());
  const imageSrc = validSrc ? src!.trim() : demoPhoto(title);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`be-safe-event-image${!imageSrc || failed ? ' is-fallback' : ''}`} aria-label={title}>
      {imageSrc && !failed ? (
        <img
          src={imageSrc}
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
