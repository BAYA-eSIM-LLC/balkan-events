import Link from 'next/link';
import { T } from '@/lib/i18n';

export default function Footer() {
  return (
    <footer className="be-site-footer">
      <div className="be-site-footer-inner">
        <nav aria-label="Informacije">
          <Link href="/privacy"><T k="privacy"/></Link>
          <Link href="/terms"><T k="terms"/></Link>
        </nav>
        <nav aria-label="Podrška">
          <Link href="/refund"><T k="refund"/></Link>
          <Link href="/support"><T k="support"/></Link>
        </nav>
      </div>
      <div className="be-site-footer-copy">© {new Date().getFullYear()} BALKAN EVENTS · BAYA eSIM LLC</div>
    </footer>
  );
}
