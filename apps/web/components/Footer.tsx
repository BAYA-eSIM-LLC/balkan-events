import Link from 'next/link';

function MiniAppStore() {
  return <a href="#" className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-white px-3 py-1.5 rounded-md text-xs transition">App Store</a>;
}
function MiniGooglePlay() {
  return <a href="#" className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-white px-3 py-1.5 rounded-md text-xs transition">Google Play</a>;
}

export default function Footer() {
  return (
    <footer className="bg-[#0b0b1f] text-zinc-300 text-sm">
      <div className="max-w-7xl mx-auto px-5 py-10 grid grid-cols-2 md:grid-cols-5 gap-x-8 gap-y-7">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <span className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">▣</span>
            <span className="flex flex-col leading-none"><span className="text-[11px] font-bold">BALKAN</span><span className="text-[10px] font-semibold text-zinc-300">EVENTS</span></span>
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-zinc-400">Discover. Experience. Connect. Regionalna platforma za događaje i prodaju ulaznica.</p>
          <div className="mt-4 flex flex-wrap gap-2"><MiniAppStore /><MiniGooglePlay /></div>
        </div>
        <div>
          <p className="text-white font-semibold text-xs tracking-wider mb-3">PLATFORMA</p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
            <Link href="/about" className="hover:text-white">O nama</Link><Link href="/search" className="hover:text-white">Događaji</Link>
            <Link href="/categories" className="hover:text-white">Kategorije</Link><Link href="/cities" className="hover:text-white">Gradovi</Link>
            <Link href="/contact" className="hover:text-white">Kontakt</Link>
          </div>
        </div>
        <div>
          <p className="text-white font-semibold text-xs tracking-wider mb-3">ORGANIZATORI</p>
          <div className="space-y-2 text-xs"><Link href="/organizer" className="block hover:text-white">Postani organizator</Link><Link href="/organizer-terms" className="block hover:text-white">Uslovi za organizatore</Link></div>
        </div>
        <div>
          <p className="text-white font-semibold text-xs tracking-wider mb-3">PRAVNE INFORMACIJE</p>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-x-3 gap-y-2 text-xs">
            <Link href="/terms" className="hover:text-white">Uslovi korištenja</Link><Link href="/privacy" className="hover:text-white">Politika privatnosti</Link>
            <Link href="/refund" className="hover:text-white">Politika povrata</Link><Link href="/cookies" className="hover:text-white">Kolačići</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-4 text-center text-xs leading-relaxed text-zinc-400">© {new Date().getFullYear()} BALKAN EVENTS. Sva prava zadržana. Vlasnik i operater: BAYA eSIM LLC.</div>
    </footer>
  );
}
