import Link from 'next/link';

type BrandLogoProps = { variant?: 'home' | 'header' };

function TicketMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M5 7h22v5a4 4 0 0 0 0 8v5H5v-5a4 4 0 0 0 0-8V7Z" fill="currentColor" />
      <path d="M16 9v14" stroke="#fff" strokeWidth="1.6" strokeDasharray="2.5 2.5" />
    </svg>
  );
}

export default function BrandLogo({ variant = 'header' }: BrandLogoProps) {
  const home = variant === 'home';
  return (
    <Link
      href="/"
      aria-label="BALKAN EVENTS početna"
      className={home ? 'be-c-brand' : 'be-site-brand be-site-brand-wordmark'}
    >
      <span className={home ? 'be-c-brand-mark' : 'be-site-brand-mark'}>
        <TicketMark />
      </span>
      <span className={home ? 'be-c-brand-words' : 'be-site-brand-words'}>
        <strong>BALKAN</strong>
        <strong>EVENTS</strong>
      </span>
    </Link>
  );
}
