import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="text-xl font-bold text-amber-400 mb-3 block">Food Delivery</Link>
            <p className="text-slate-500 text-sm leading-relaxed">
              Dein Essen. Schnell geliefert. Entdecke die besten Restaurants in deiner Nähe.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold text-slate-200 mb-4">Entdecken</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/restaurants" className="text-slate-500 hover:text-amber-400 transition-colors">Restaurants</Link></li>
              <li><Link href="/register-restaurant" className="text-slate-500 hover:text-amber-400 transition-colors">Restaurant anmelden</Link></li>
              <li><Link href="/login" className="text-slate-500 hover:text-amber-400 transition-colors">Anmelden</Link></li>
              <li><Link href="/register" className="text-slate-500 hover:text-amber-400 transition-colors">Registrieren</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 mb-4">Rechtliches</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/impressum" className="text-slate-500 hover:text-amber-400 transition-colors">Impressum</Link></li>
              <li><Link href="/datenschutz" className="text-slate-500 hover:text-amber-400 transition-colors">Datenschutz</Link></li>
              <li><Link href="#" className="text-slate-500 hover:text-amber-400 transition-colors">AGB</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 mb-4">Kontakt</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>info@gianluigi-plantone.de</li>
              <li>Rauhe Hardt 1c</li>
              <li>58642 Iserlohn</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-600">© {new Date().getFullYear()} Food Delivery. Alle Rechte vorbehalten.</p>
          <div className="flex gap-6 text-sm">
            <Link href="/impressum" className="text-slate-500 hover:text-amber-400 transition-colors">Impressum</Link>
            <Link href="/datenschutz" className="text-slate-500 hover:text-amber-400 transition-colors">Datenschutz</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}