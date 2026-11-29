'use client';
import { useState } from 'react';
export default function EventVideo({ videoId, title }: { videoId: string; title: string }) {
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const watchUrl = 'https://www.youtube.com/watch?v=' + encodeURIComponent(videoId);
  const thumbnail = 'https://i.ytimg.com/vi/' + encodeURIComponent(videoId) + '/hqdefault.jpg';
  return (
    <a className="be-c-video-card" href={watchUrl} target="_blank" rel="noopener noreferrer" aria-label={'Pogledaj video: ' + title + ' na YouTubeu'}>
      {!thumbnailFailed ? <img src={thumbnail} alt="" loading="lazy" onError={() => setThumbnailFailed(true)} /> : <span className="be-c-video-art" aria-hidden="true">▶</span>}
      <span className="be-c-video-shade" />
      <span className="be-c-video-play" aria-hidden="true">▶</span>
      <span className="be-c-video-copy"><strong>Video za ovaj događaj</strong><small>Otvori na YouTubeu</small></span>
      <span className="be-c-video-brand">YouTube ↗</span>
    </a>
  );
}
