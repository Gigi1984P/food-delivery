export default function DatenschutzPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Datenschutzerklärung</h1>
      <div className="space-y-6 text-gray-700">
        <section>
          <h2 className="text-xl font-semibold mb-2">1. Datenschutz auf einen Blick</h2>
          <p>Diese Datenschutzerklärung informiert über die Verarbeitung personenbezogener Daten auf dieser Plattform.</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold mb-2">2. Verantwortlicher</h2>
          <p>Gianluigi Plantone</p>
          <p>Rauhe Hardt 1c, 58642 Iserlohn</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold mb-2">3. Gespeicherte Daten</h2>
          <p>Wir speichern: E-Mail, Name, Bestellhistorie, Lieferadressen.</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold mb-2">4. Ihre Rechte</h2>
          <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Einschränkung der Verarbeitung.</p>
        </section>
      </div>
    </div>
  );
}
