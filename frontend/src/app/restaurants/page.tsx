'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';

interface Restaurant {
  id: number; name: string; description: string | null; address: string | null;
  imageUrl: string | null; deliveryRadiusKm: number | null;
  isApproved: boolean; isActive: boolean;
  avgRating?: number; reviewCount?: number;
}

type SortField = 'name' | 'rating';
type SortDir = 'asc' | 'desc';

export default function RestaurantsPage() {
  const searchParams = useSearchParams();
  const initialPlz = searchParams.get('plz') || '';

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filtered, setFiltered] = useState<Restaurant[]>([]);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState(initialPlz);
  const [plzFilter, setPlzFilter] = useState(initialPlz);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const { isLoggedIn } = useAuth();

  async function loadRestaurants(plz?: string) {
    setLoading(true);
    try {
      const url = plz ? `/api/restaurants?postalCode=${encodeURIComponent(plz)}` : '/api/restaurants';
      const res = await fetch(url);
      const d = await res.json();
      if (d.success) {
        const active = d.data.filter((r: Restaurant) => r.isApproved && r.isActive);
        setRestaurants(active);
        setFiltered(active);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    loadRestaurants(initialPlz || undefined);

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
    let result = restaurants.filter(r =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description?.toLowerCase() || '').includes(search.toLowerCase()) ||
      (r.address?.toLowerCase() || '').includes(search.toLowerCase())
    );
    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') cmp = a.name.localeCompare(b.name);
      if (sortField === 'rating') cmp = (b.avgRating || 0) - (a.avgRating || 0);
      return sortDir === 'asc' ? -cmp : cmp;
    });
    setFiltered(result);
  }, [search, restaurants, sortField, sortDir]);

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

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }

  function applyPlzFilter() {
    loadRestaurants(plzFilter || undefined);
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Restaurants</h1>
        <div className="flex gap-2 items-center">
          <input
            value={plzFilter}
            onChange={e => setPlzFilter(e.target.value)}
            placeholder="PLZ..."
            maxLength={10}
            className="border rounded-lg px-4 py-2 w-32"
          />
          <button
            onClick={applyPlzFilter}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
          >
            Suchen
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <button onClick={() => toggleSort('name')} className={`text-sm px-3 py-1 rounded ${sortField === 'name' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          Name {sortField === 'name' && (sortDir === 'asc' ? '↑' : '↓')}
        </button>
        <button onClick={() => toggleSort('rating')} className={`text-sm px-3 py-1 rounded ${sortField === 'rating' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          Bewertung {sortField === 'rating' && (sortDir === 'asc' ? '↑' : '↓')}
        </button>
      </div>

      <p className="text-gray-500 mb-4">{filtered.length} {filtered.length === 1 ? 'Restaurant' : 'Restaurants'} gefunden</p>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500">Keine Restaurants gefunden.</p>
          {plzFilter && <p className="text-gray-400 text-sm mt-2">Für PLZ {plzFilter} wurden keine Restaurants gefunden.</p>}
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
                  <button onClick={() => toggleFavorite(r.id)} className="text-2xl">
                    {favorites.has(r.id) ? '❤️' : '🤍'}
                  </button>
                </div>
                {r.avgRating && r.avgRating > 0 && (
                  <p className="text-yellow-600 text-sm mb-1">⭐ {r.avgRating.toFixed(1)} ({r.reviewCount || 0} Bewertungen)</p>
                )}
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
