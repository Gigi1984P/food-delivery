'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [plz, setPlz] = useState('');
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setAnimated(true);
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (plz.trim()) {
      router.push(`/restaurants?plz=${encodeURIComponent(plz.trim())}`);
    } else {
      router.push('/restaurants');
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-slate-950 px-4">
        {/* Animated background blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[700px] bg-amber-500/[0.07] rounded-full blur-[120px] pointer-events-none animate-pulse" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[500px] bg-orange-500/[0.06] rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-rose-500/[0.04] rounded-full blur-[80px] pointer-events-none" />

        {/* Floating elements */}
        <div className="absolute top-20 left-[10%] text-4xl animate-bounce duration-[3000ms] opacity-20">🍕</div>
        <div className="absolute top-32 right-[15%] text-3xl animate-bounce duration-[4000ms] opacity-20">🍣</div>
        <div className="absolute bottom-32 left-[20%] text-3xl animate-bounce duration-[3500ms] opacity-20">🍔</div>
        <div className="absolute bottom-20 right-[10%] text-4xl animate-bounce duration-[4500ms] opacity-20">🌮</div>

        <div className={`relative max-w-5xl mx-auto text-center transition-all duration-1000 ${animated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Social proof badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/60 border border-slate-700/60 text-sm text-slate-300 mb-8 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="font-medium">Über 50 Restaurants</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">Durchschnittlich 4.8 ★</span>
          </div>

          <h1 className="text-6xl md:text-7xl lg:text-8xl font-extrabold mb-6 tracking-tight leading-[1.1]">
            Dein Essen.
            <br />
            <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent">
              Schnell geliefert.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Entdecke die besten Restaurants in deiner Nähe. Frisch zubereitet, 
            in unter 30 Minuten bei dir – ohne versteckte Kosten.
          </p>

          {/* PLZ Search - elevated card */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-10">
            <div className="flex gap-2 p-2 bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl shadow-black/40 focus-within:border-amber-500/50 transition-colors">
              <input
                type="text"
                value={plz}
                onChange={(e) => setPlz(e.target.value)}
                placeholder="Deine Postleitzahl..."
                maxLength={10}
                className="flex-1 px-5 py-4 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none text-lg"
              />
              <button
                type="submit"
                className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 rounded-xl font-bold text-lg hover:from-amber-400 hover:to-orange-400 transition-all whitespace-nowrap shadow-lg shadow-amber-500/20"
              >
                Essen finden →
              </button>
            </div>
            <p className="text-slate-500 text-sm mt-3">Beispiel: 44135 Dortmund</p>
          </form>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center gap-8 text-sm text-slate-400">
            <TrustBadge icon="clock" text="Schnelle Lieferung" />
            <TrustBadge icon="check" text="Keine versteckten Kosten" />
            <TrustBadge icon="star" text="Top bewertet" />
            <TrustBadge icon="shield" text="Sichere Zahlung" />
          </div>
        </div>
      </section>

      {/* Categories Quick Select */}
      <section className="py-12 px-4 bg-slate-950 border-y border-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-slate-500 text-sm mb-6 uppercase tracking-wider font-medium">Beliebte Kategorien</p>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { icon: '🍕', name: 'Pizza', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
              { icon: '🍣', name: 'Sushi', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
              { icon: '🍔', name: 'Burger', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
              { icon: '🌮', name: 'Mexikanisch', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
              { icon: '🥗', name: 'Salat', color: 'bg-green-500/10 text-green-400 border-green-500/20' },
              { icon: '🍜', name: 'Asiatisch', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
              { icon: '🥡', name: 'China', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
              { icon: '🍰', name: 'Dessert', color: 'bg-pink-500/10 text-pink-400 border-pink-500/20' },
            ].map((cat) => (
              <Link
                href="/restaurants"
                key={cat.name}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl border ${cat.color} hover:scale-105 transition-transform cursor-pointer backdrop-blur-sm`}
              >
                <span className="text-lg">{cat.icon}</span>
                <span className="font-medium text-sm">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 bg-slate-900/30">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '50+', label: 'Restaurants' },
              { value: '10k+', label: 'Bestellungen' },
              { value: '4.8', label: 'Durchschnitt', suffix: '★' },
              { value: '25', label: 'Min. Lieferzeit', suffix: 'Min' },
            ].map((stat) => (
              <div key={stat.label} className="group">
                <div className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent mb-2">
                  {stat.value}{stat.suffix && <span className="text-2xl ml-1">{stat.suffix}</span>}
                </div>
                <div className="text-slate-400 text-sm font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurant Teaser */}
      <section className="py-20 px-4 bg-slate-950">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">Beliebte Restaurants</h2>
              <p className="text-slate-400">Die Besten in deiner Stadt</p>
            </div>
            <Link href="/restaurants" className="hidden sm:inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors font-medium">
              Alle ansehen →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Sushi Master', cat: 'Japanisch', rating: 4.8, time: '25-45 Min.', price: '€€', featured: true },
              { name: 'Oasis Döner', cat: 'Orientalisch', rating: 4.6, time: '15-30 Min.', price: '€' },
              { name: 'La Bella Italia', cat: 'Italienisch', rating: 4.9, time: '30-50 Min.', price: '€€€' },
              { name: 'Taco Loco', cat: 'Mexikanisch', rating: 4.5, time: '20-40 Min.', price: '€€' },
            ].map((r) => (
              <Link href="/restaurants" key={r.name} className="block group">
                <div className="relative bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-amber-500/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/5 h-full flex flex-col">
                  {r.featured && (
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-amber-500/90 text-slate-950 text-xs font-bold uppercase tracking-wide">
                      Bestseller
                    </div>
                  )}
                  <div className="h-32 bg-gradient-to-br from-slate-800 to-slate-700 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform duration-500">
                    🍽️
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-lg">{r.name}</h3>
                      <span className="text-slate-500 text-sm">{r.price}</span>
                    </div>
                    <p className="text-slate-500 text-sm mb-3">{r.cat}</p>
                    <div className="flex items-center justify-between text-sm mt-auto">
                      <span className="flex items-center gap-1 text-amber-400 font-semibold">
                        <span>★</span> {r.rating}
                      </span>
                      <span className="flex items-center gap-1 text-slate-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        {r.time}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          
          <div className="text-center mt-10 sm:hidden">
            <Link href="/restaurants" className="inline-flex items-center gap-2 px-6 py-3 border border-slate-700 rounded-xl text-slate-300 hover:border-slate-500 transition-colors">
              Alle Restaurants ansehen →
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-slate-900/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">So einfach geht's</h2>
            <p className="text-slate-400">Vom Hunger bis zum Genuss in 3 Schritten</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-slate-800 via-amber-500/30 to-slate-800" />
            
            {[
              { step: '01', icon: '🍕', title: 'Restaurant wählen', desc: 'Durchstöbere über 50 Restaurants und finde deinen Favoriten.' },
              { step: '02', icon: '🛒', title: 'Gerichte bestellen', desc: 'Füge deine Lieblingsgerichte dem Warenkorb hinzu und zahle sicher.' },
              { step: '03', icon: '🚀', title: 'Genießen', desc: 'Dein Essen wird frisch zubereitet und schnell zu dir geliefert.' },
            ].map((item, i) => (
              <div key={item.step} className="relative bg-slate-900/50 border border-slate-800 rounded-2xl p-8 hover:border-amber-500/30 transition-all duration-300 hover:-translate-y-1 group">
                <div className="absolute -top-4 left-8 w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-sm shadow-lg shadow-amber-500/20 z-10">
                  {item.step}
                </div>
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{item.icon}</div>
                <h3 className="text-xl font-bold mb-2 text-slate-100">{item.title}</h3>
                <p className="text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Activity / Social Proof */}
      <section className="py-16 px-4 bg-slate-950">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700/50 rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm mb-4">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                Jetzt live
              </div>
              <h3 className="text-2xl md:text-3xl font-bold mb-3">Gerade eben bestellt</h3>
              <div className="space-y-3">
                {[
                  { name: 'Max aus Dortmund', action: 'hat bei Sushi Master bestellt', time: 'vor 2 Min.' },
                  { name: 'Lisa aus Bochum', action: 'hat bei La Bella Italia bestellt', time: 'vor 5 Min.' },
                  { name: 'Tim aus Essen', action: 'hat bei Oasis Döner bestellt', time: 'vor 8 Min.' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-slate-300">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">
                      {item.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <span className="font-medium">{item.name}</span>{' '}
                      <span className="text-slate-500">{item.action}</span>
                    </div>
                    <span className="text-slate-600 text-sm">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-shrink-0 text-center">
              <div className="text-5xl font-extrabold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent mb-1">
                247
              </div>
              <div className="text-slate-400 text-sm">Bestellungen heute</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-slate-900/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Das sagen unsere Kunden</h2>
            <p className="text-slate-400">Über 10.000 zufriedene Bestellungen</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Anna M.', text: 'Super schnelle Lieferung und das Essen war noch warm. Absolute Empfehlung!', rating: 5 },
              { name: 'Ben S.', text: 'Endlich eine App, die funktioniert. Bestellung war in unter 2 Minuten erledigt.', rating: 5 },
              { name: 'Clara F.', text: 'Große Auswahl an Restaurants. Besonders das Sushi ist hier unschlagbar.', rating: 5 },
            ].map((t) => (
              <div key={t.name} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-amber-500/20 transition-colors">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  ))}
                </div>
                <p className="text-slate-300 mb-6 leading-relaxed text-lg">{"\u201C"}{t.text}{"\u201D"}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-sm font-bold text-slate-950">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <span className="font-medium text-slate-200 block">{t.name}</span>
                    <span className="text-slate-500 text-sm">Verifizierter Kunde</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Urgency CTA Banner */}
      <section className="py-16 px-4 bg-slate-950">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-slate-900 to-orange-500/10 border border-amber-500/20 rounded-3xl p-10 md:p-14 text-center">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-medium mb-6">
                🔥 Nur für kurze Zeit
              </div>
              
              <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
                20% auf deine
                <br />
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                  erste Bestellung
                </span>
              </h2>
              
              <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
                Nutze den Code <span className="font-mono text-amber-400 bg-amber-500/10 px-2 py-1 rounded">WILLKOMMEN20</span> beim Checkout und spare auf dein erstes Essen.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/restaurants"
                  className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 rounded-xl font-bold text-lg hover:from-amber-400 hover:to-orange-400 transition-all shadow-lg shadow-amber-500/20"
                >
                  Jetzt bestellen →
                </Link>
                <Link
                  href="/register"
                  className="px-8 py-4 border border-slate-600 text-slate-200 rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors"
                >
                  Konto erstellen
                </Link>
              </div>
              
              <p className="text-slate-500 text-sm mt-6">Gilt für Neukunden • Mindestbestellwert 15 €</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4 bg-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/[0.03] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight">
            Worauf wartest du
            <br />
            <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">noch?</span>
          </h2>
          <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto">
            Melde dich kostenlos an und entdecke die besten Restaurants in deiner Stadt.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/restaurants"
              className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 rounded-xl font-bold text-lg hover:from-amber-400 hover:to-orange-400 transition-all shadow-lg shadow-amber-500/20"
            >
              Essen entdecken →
            </Link>
            <Link
              href="/register-restaurant"
              className="px-8 py-4 border border-slate-700 text-slate-300 rounded-xl font-bold text-lg hover:border-slate-500 transition-colors"
            >
              Restaurant anmelden
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function TrustBadge({ icon, text }: { icon: string; text: string }) {
  const icons: Record<string, React.ReactNode> = {
    clock: <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    check: <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    star: <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>,
    shield: <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  };

  return (
    <div className="flex items-center gap-2">
      {icons[icon]}
      <span className="text-slate-400">{text}</span>
    </div>
  );
}
