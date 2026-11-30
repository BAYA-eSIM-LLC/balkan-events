'use client';

export default function ShareButtons({ title, url }: { title: string; url: string }) {
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);

  return (
    <div className="be-c-share">
      <a href={`https://wa.me/?text=${text}%20${encoded}`} target="_blank" rel="noreferrer" className="be-c-share-whatsapp" aria-label="Podijeli događaj na WhatsAppu">
        <span className="be-c-share-whatsapp-icon" aria-hidden="true">◉</span>
        <span><strong>WhatsApp</strong><small>Podijeli događaj</small></span>
        <span className="be-c-share-arrow" aria-hidden="true">↗</span>
      </a>
      <a href={`https://t.me/share/url?url=${encoded}&text=${text}`} target="_blank" rel="noreferrer" className="be-c-share-secondary">Telegram</a>
      <a href={`mailto:?subject=${text}&body=${encoded}`} className="be-c-share-secondary">Email</a>
    </div>
  );
}
