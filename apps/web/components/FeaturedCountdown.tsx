'use client';
import { useEffect, useState } from 'react';

export default function FeaturedCountdown({ date }: { date: string }) {
  const [parts, setParts] = useState<number[] | null>(null);
  useEffect(() => {
    const target = new Date(date).getTime();
    const tick = () => {
      const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));
      setParts([Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [date]);
  if (!parts || parts.every(value => value === 0)) return null;
  return <div className="v5-countdown" aria-label="Odbrojavanje do događaja">{parts.map((value, index) => <div key={index}><b>{String(value).padStart(2,'0')}</b><small>{['dana','sati','min','sek'][index]}</small></div>)}</div>;
}
