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
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRestaurants();
  }, []);

  async function loadRestaurants(query?: string) {
    setLoading(true);
    try {
      const url = query ? `/api/restaurants/search?q=${encodeURIComponent(query)}` : '/api/restaurants';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) setRestaurants(data.data);
    } catch (e) {
      console.error('Failed to load restaurants:', e);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    loadRestaurants(search);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <h1 className="text-3xl font-bold">Restaurants</h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Suchen..."
            className="border rounded-lg px-4 py-2 w-64 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            🔍
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      ) : restaurants.length === 0 ? (
        <p className="text-gray-500">Keine Restaurants gefunden.</p>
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
