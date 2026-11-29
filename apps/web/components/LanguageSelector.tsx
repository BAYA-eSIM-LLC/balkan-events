'use client';

import { useLanguage, type LanguageCode } from '@/components/LanguageProvider';

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'BS', label: 'BS' },
  { code: 'HR', label: 'HR' },
  { code: 'SRB', label: 'SRB' },
  { code: 'CG', label: 'CG' },
  { code: 'MKD', label: 'MKD' },
  { code: 'SLO', label: 'SLO' },
  { code: 'ENG', label: 'ENG' },
];

export default function LanguageSelector() {
  const { language, setLanguage, hasSelectedLanguage, t } = useLanguage();

  return (
    <label className="be-language-picker">
      <span className="sr-only">{t('chooseLanguage')}</span>
      <select
        aria-label={t('chooseLanguage')}
        value={hasSelectedLanguage ? language : ''}
        onChange={(event) => setLanguage(event.target.value as LanguageCode)}
      >
        <option value="" disabled>{t('chooseLanguage')}</option>
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>{item.label}</option>
        ))}
      </select>
    </label>
  );
}
