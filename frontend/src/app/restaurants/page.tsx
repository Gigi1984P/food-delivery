'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Restaurant {
  id: number;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
}

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/restaurants')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setRestaurants(data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Restaurants</h1>
      {restaurants.length === 0 ? (
        <p className="text-gray-500">Keine Restaurants vorhanden.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((r) => (
            <Link
              key={r.id}
              href={`/restaurants/${r.id}`}
              className="border rounded-lg p-6 hover:shadow-lg transition-shadow bg-white"
            >
              <h2 className="text-xl font-semibold mb-2">{r.name}</h2>
              {r.description && <p className="text-gray-600 mb-3 text-sm line-clamp-2">{r.description}</p>}
              {r.address && <p className="text-gray-500 text-sm">📍 {r.address}</p>}
              {r.phone && <p className="text-gray-500 text-sm">📞 {r.phone}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
