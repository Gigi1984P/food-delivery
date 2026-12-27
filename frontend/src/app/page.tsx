'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [plz, setPlz] = useState('');

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (plz.trim()) {
      router.push(`/restaurants?plz=${encodeURIComponent(plz.trim())}`);
    } else {
      router.push('/restaurants');
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 pt-20 pb-24 px-4">
        {/* Decorative gradient blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto text-center">
          {/* Social proof badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700 text-sm text-slate-300 mb-8">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Über 50 Restaurants in deiner Nähe
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Dein Essen.
            <br />
            <span className="text-amber-500">Schnell geliefert.</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Entdecke die besten Restaurants in deiner Nähe und bestelle mit wenigen Klicks.
            Frisch zubereitet, schnell geliefert, ohne Wartezeit.
          </p>

          {/* PLZ-Suche - prominent, groß */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-12">
            <div className="flex gap-2 p-2 bg-slate-900/80 backdrop-blur rounded-2xl border border-slate-700 shadow-2xl shadow-black/50">
              <input
                type="text"
                value={plz}
                onChange={(e) => setPlz(e.target.value)}
                placeholder="Postleitzahl eingeben..."
                maxLength={10}
                className="flex-1 px-5 py-4 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none text-lg"
              />
              <button
                type="submit"
                className="px-8 py-4 bg-amber-500 text-slate-950 rounded-xl font-bold text-lg hover:bg-amber-400 transition-colors whitespace-nowrap"
              >
                Essen finden →
              </button>
            </div>
            <p className="text-slate-500 text-sm mt-3">Gib deine PLZ ein, um Restaurants in deinem Liefergebiet zu finden</p>
          </form>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Schnelle Lieferung
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Keine versteckten Kosten
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
              Top bewertet
            </div>
          </div>
        </div>
      </section>

      {/* Restaurant-Teaser */}
      <section className="py-20 px-4 bg-slate-950">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Beliebte Restaurants</h2>
            <p className="text-slate-400">Entdecke die beliebtesten Restaurants in deiner Stadt</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Sushi Master', cat: 'Japanisch', rating: 4.8, time: '25-45 Min.' },
              { name: 'Oasis Döner', cat: 'Orientalisch', rating: 4.6, time: '15-30 Min.' },
              { name: 'La Bella Italia', cat: 'Italienisch', rating: 4.9, time: '30-50 Min.' },
              { name: 'Taco Loco', cat: 'Mexikanisch', rating: 4.5, time: '20-40 Min.' },
            ].map((r) => (
              <Link href="/restaurants" key={r.name} className="block">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-amber-500/50 transition-colors group cursor-pointer h-full">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-2xl mb-4 group-hover:bg-amber-500/20 group-hover:text-amber-400 transition-colors">
                    🍽️
                  </div>
                  <h3 className="font-bold text-lg mb-1">{r.name}</h3>
                  <p className="text-slate-500 text-sm mb-3">{r.cat}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-amber-400 font-medium">★ {r.rating}</span>
                    <span className="text-slate-500">{r.time}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/restaurants" className="inline-flex items-center gap-2 px-6 py-3 border border-slate-700 rounded-xl text-slate-300 hover:border-slate-500 hover:text-white transition-colors">
              Alle Restaurants ansehen →
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Wie es funktioniert</h2>
            <p className="text-slate-400">In drei einfachen Schritten zu deinem Lieblingsessen</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              step="01"
              icon="🍕"
              title="Restaurant wählen"
              description="Durchstöbere eine Vielzahl von Restaurants und finde deinen Favoriten."
            />
            <FeatureCard
              step="02"
              icon="🛒"
              title="Bestellen"
              description="Füge deine Lieblingsgerichte dem Warenkorb hinzu und gehe zur Kasse."
            />
            <FeatureCard
              step="03"
              icon="🚀"
              title="Lieferung"
              description="Wir kümmern uns um den Rest – dein Essen kommt frisch und schnell zu dir."
            />
          </div>
        </div>
      </section>

      {/* Social Proof / Testimonials */}
      <section className="py-20 px-4 bg-slate-950">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Das sagen unsere Kunden</h2>
            <p className="text-slate-400">Über 10.000 zufriedene Bestellungen</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Anna M.', text: 'Super schnelle Lieferung und das Essen war noch warm. Absolute Empfehlung!', rating: 5 },
              { name: 'Ben S.', text: 'Endlich eine App, die funktioniert. Bestellung war in unter 2 Minuten erledigt.', rating: 5 },
              { name: 'Clara F.', text: 'Große Auswahl an Restaurants. Besonders das Sushi ist hier unschlagbar.', rating: 5 },
            ].map((t) => (
              <div key={t.name} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <span key={i} className="text-amber-400">★</span>
                  ))}
                </div>
                <p className="text-slate-300 mb-6 leading-relaxed">{"\u201C"}{t.text}{"\u201D"}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-300">
                    {t.name.charAt(0)}
                  </div>
                  <span className="font-medium text-slate-200">{t.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Bereit zu bestellen?</h2>
          <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto">
            Melde dich kostenlos an und entdecke die besten Restaurants in deiner Stadt.
            Dein erstes Essen wartet schon.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/restaurants"
              className="px-8 py-4 bg-amber-500 text-slate-950 rounded-xl font-bold text-lg hover:bg-amber-400 transition-colors"
            >
              Jetzt Essen finden →
            </Link>
            <Link
              href="/register"
              className="px-8 py-4 border border-slate-600 text-slate-200 rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors"
            >
              Konto erstellen
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ step, icon, title, description }: { step: string; icon: string; title: string; description: string }) {
  return (
    <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-amber-500/30 transition-colors">
      <span className="absolute top-6 right-6 text-5xl font-bold text-slate-800/50 select-none">{step}</span>
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2 text-slate-100">{title}</h3>
      <p className="text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}
