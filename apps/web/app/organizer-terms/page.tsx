import { T } from '@/lib/i18n';
export default function OrganizerTerms() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-6"><T k="organizerTermsTitle"/></h1>
      <p className="text-zinc-600 leading-relaxed"><T k="organizerTermsText"/></p>
    </div>
  );
}
