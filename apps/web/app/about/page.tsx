import { T } from '@/lib/i18n';
export default function About() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-6"><T k="aboutTitle"/></h1>
      <p className="text-zinc-600 leading-relaxed"><T k="aboutText"/></p>
      <p className="mt-4 text-zinc-600 leading-relaxed"><T k="prep"/></p>
    </div>
  );
}
