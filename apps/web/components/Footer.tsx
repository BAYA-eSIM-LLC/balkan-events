import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="be-site-footer">
      <div className="be-site-footer-inner">
        <nav aria-label="Informacije">
          <Link href="/privacy">Privatnost</Link>
          <Link href="/terms">Uslovi korištenja</Link>
        </nav>
        <nav aria-label="Podrška">
          <Link href="/refund">Povrat novca</Link>
          <Link href="/support">Podrška</Link>
        </nav>
      </div>
      <div className="be-site-footer-copy">© {new Date().getFullYear()} BALKAN EVENTS · BAYA eSIM LLC</div>
    </footer>
  );
}
