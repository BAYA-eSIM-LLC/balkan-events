'use client';

import { useLanguage, type LanguageCode } from '@/components/LanguageProvider';

type TranslationKey = Parameters<ReturnType<typeof useLanguage>['t']>[0];

export default function LocalizedText({ k, as = 'span', className }: { k: TranslationKey; as?: 'span' | 'strong' | 'small' | 'h2' | 'p'; className?: string }) {
  const { t } = useLanguage();
  return <>{/* translated public interface text */}{requireText(t(k), as, className)}</>;
}

function requireText(value: string, tag: 'span' | 'strong' | 'small' | 'h2' | 'p', className?: string) {
  const Tag = tag;
  return <Tag className={className}>{value}</Tag>;
}
