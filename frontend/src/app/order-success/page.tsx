import Link from 'next/link';

export default function OrderSuccessPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="text-6xl mb-4">✅</div>
      <h1 className="text-3xl font-bold mb-4">Bestellung erfolgreich!</h1>
      <p className="text-gray-600 mb-8">Deine Bestellung wurde aufgenommen und wird bearbeitet.</p>
      <div className="flex gap-4 justify-center">
        <Link href="/restaurants" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Weiter bestellen
        </Link>
        <Link href="/admin" className="px-6 py-3 border rounded-lg hover:bg-gray-50">
          Bestellungen ansehen
        </Link>
      </div>
    </div>
  );
}
