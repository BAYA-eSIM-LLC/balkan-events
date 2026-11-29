import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="be-site-footer">
      <div className="be-site-footer-inner">
        <nav aria-label="Informacije">
          <Link href="/privacy">{t("privacy")}</Link>
          <Link href="/terms">{t("terms")}</Link>
        </nav>
        <nav aria-label="Podrška">
          <Link href="/refund">{t("refund")}</Link>
          <Link href="/support">{t("support")}</Link>
        </nav>
      </div>
      <div className="be-site-footer-copy">© {new Date().getFullYear()} BALKAN EVENTS · BAYA eSIM LLC</div>
    </footer>
  );
}
