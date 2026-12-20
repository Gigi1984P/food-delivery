'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/app/auth/AuthContext';

interface Restaurant {
  id: number; name: string; description: string | null; address: string | null;
  imageUrl: string | null; deliveryRadiusKm: number | null;
  isApproved: boolean; isActive: boolean;
}

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filtered, setFiltered] = useState<Restaurant[]>([]);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    fetch('/api/restaurants').then(r => r.json()).then(d => {
      if (d.success) {
        const active = d.data.filter((r: Restaurant) => r.isApproved && r.isActive);
        setRestaurants(active);
        setFiltered(active);
      }
    }).finally(() => setLoading(false));

    if (isLoggedIn) {
      const token = localStorage.getItem('token');
      fetch('/api/favorites', { headers: { Authorization: `Bearer ${token || ''}` } })
        .then(r => r.json())
        .then(d => {
          if (d.success) setFavorites(new Set(d.data.map((f: any) => f.restaurantId)));
        });
    }
  }, [isLoggedIn]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(restaurants.filter(r =>
      r.name.toLowerCase().includes(q) ||
      (r.description?.toLowerCase() || '').includes(q) ||
      (r.address?.toLowerCase() || '').includes(q)
    ));
  }, [search, restaurants]);

  async function toggleFavorite(id: number) {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ restaurantId: id }),
      });
      const data = await res.json();
      setFavorites(prev => {
        const next = new Set(prev);
        if (data.action === 'added') next.add(id); else next.delete(id);
        return next;
      });
    } catch (e) { console.error(e); }
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Restaurants</h1>
        <div className="flex gap-2">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Suchen..."
            className="border rounded-lg px-4 py-2 w-64"
          />
          {search && <button onClick={() => setSearch('')} className="text-gray-400 hover:text-gray-600">✕</button>}
        </div>
      </div>

      <p className="text-gray-500 mb-4">{filtered.length} {filtered.length === 1 ? 'Restaurant' : 'Restaurants'} gefunden</p>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500">Keine Restaurants gefunden.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((r) => (
            <div key={r.id} className="border rounded-lg overflow-hidden bg-white hover:shadow-lg transition-shadow">
              {r.imageUrl ? (
                <img src={r.imageUrl} alt={r.name} className="w-full h-48 object-cover" />
              ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400">Kein Bild</div>
              )}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Link href={`/restaurants/${r.id}`} className="text-lg font-semibold hover:text-blue-600">{r.name}</Link>
                  <button onClick={() => toggleFavorite(r.id)} className="text-2xl">{favorites.has(r.id) ? '❤️' : '🤍'}</button>
                </div>
                {r.description && <p className="text-gray-600 text-sm mb-2">{r.description}</p>}
                {r.address && <p className="text-gray-500 text-sm">📍 {r.address}</p>}
                {r.deliveryRadiusKm && <p className="text-gray-500 text-sm">🛵 {r.deliveryRadiusKm} km</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
