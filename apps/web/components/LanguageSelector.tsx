'use client';

import { useEffect, useState } from 'react';

const LANGUAGES = [
  { code: 'BS', label: 'BS', htmlLang: 'bs' },
  { code: 'HR', label: 'HR', htmlLang: 'hr' },
  { code: 'SRB', label: 'SRB', htmlLang: 'sr' },
  { code: 'CG', label: 'CG', htmlLang: 'sr-ME' },
  { code: 'MKD', label: 'MKD', htmlLang: 'mk' },
  { code: 'SLO', label: 'SLO', htmlLang: 'sl' },
  { code: 'ENG', label: 'ENG', htmlLang: 'en' },
] as const;

const STORAGE_KEY = 'balkan-events-language';

export default function LanguageSelector() {
  const [language, setLanguage] = useState('');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) || '';
    const valid = LANGUAGES.some((item) => item.code === saved) ? saved : '';
    setLanguage(valid);
    if (valid) {
      const selected = LANGUAGES.find((item) => item.code === valid);
      if (selected) document.documentElement.lang = selected.htmlLang;
    }
  }, []);

  function changeLanguage(value: string) {
    setLanguage(value);
    if (!value) {
      window.localStorage.removeItem(STORAGE_KEY);
      document.documentElement.lang = 'bs';
      window.dispatchEvent(new CustomEvent('balkan-language-change', { detail: { language: 'BS' } }));
      return;
    }
    const selected = LANGUAGES.find((item) => item.code === value);
    if (!selected) return;
    window.localStorage.setItem(STORAGE_KEY, selected.code);
    document.documentElement.lang = selected.htmlLang;
    window.dispatchEvent(new CustomEvent('balkan-language-change', { detail: { language: selected.code } }));
  }

  return (
    <label className="be-language-picker">
      <span className="sr-only">Izaberi jezik</span>
      <select
        aria-label="Izaberi jezik"
        value={language}
        onChange={(event) => changeLanguage(event.target.value)}
      >
        <option value="">Izaberi jezik</option>
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>{item.label}</option>
        ))}
      </select>
    </label>
  );
}
