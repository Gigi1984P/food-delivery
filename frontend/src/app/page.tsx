import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">
            Dein Essen. Schnell geliefert.
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Entdecke die besten Restaurants in deiner Nähe und bestelle mit wenigen Klicks – 
            direkt online, ohne Wartezeit.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/restaurants"
              className="px-8 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:bg-blue-50 transition-colors"
            >
              Restaurants entdecken →
            </Link>
            <Link
              href="/register"
              className="px-8 py-4 border-2 border-white text-white rounded-lg font-bold text-lg hover:bg-white/10 transition-colors"
            >
              Konto erstellen
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Wie es funktioniert</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon="🍕"
              title="Restaurant wählen"
              description="Durchstöbere eine Vielzahl von Restaurants und finde deinen Favoriten."
            />
            <FeatureCard
              icon="🛒"
              title="Bestellen"
              description="Füge deine Lieblingsgerichte dem Warenkorb hinzu und gehe zur Kasse."
            />
            <FeatureCard
              icon="🚀"
              title="Lieferung"
              description="Wir kümmern uns um den Rest – dein Essen kommt frisch und schnell zu dir."
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Bereit zu bestellen?</h2>
          <p className="text-gray-600 mb-8">
            Melde dich an und entdecke die besten Restaurants in deiner Stadt.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/restaurants"
              className="px-8 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 transition-colors"
            >
              Jetzt loslegen
            </Link>
            <Link
              href="/admin"
              className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors"
            >
              Admin Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4 text-center text-sm">
        <p>© 2024 Food Delivery. Alle Rechte vorbehalten.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="text-center p-6">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
