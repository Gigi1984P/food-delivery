import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Food Delivery</h1>
        <p className="text-lg text-gray-600 mb-8">SaaS Platform – in Entwicklung</p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/admin"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            📊 Admin Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
