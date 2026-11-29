'use client';
import { useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

const faqs = [
  ['faq1q', 'faq1a'],
  ['faq2q', 'faq2a'],
  ['faq3q', 'faq3a'],
  ['faq4q', 'faq4a'],
  ['faq5q', 'faq5a'],
  ['faq6q', 'faq6a'],
] as const;

export default function FAQ() {
  const { t } = useLanguage();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a1230] to-[#0d0b1f] text-white pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-2">{t('faqTitle')}</h1>
        <p className="text-zinc-400 mb-8">{t('faqIntro')}</p>
        <div className="space-y-3">
          {faqs.map(([question, answer], i) => (
            <div key={question} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full px-5 py-4 text-left flex justify-between items-center"
                aria-expanded={open === i}
              >
                <span className="font-medium">{t(question)}</span>
                <span className="text-zinc-400">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && <div className="px-5 pb-4 text-zinc-400">{t(answer)}</div>}
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <p className="text-zinc-400 mb-3">{t('faqNotFound')}</p>
          <a href="/contact" className="text-purple-400 hover:text-purple-300">{t('contactUs')}</a>
        </div>
      </div>
    </div>
  );
}
