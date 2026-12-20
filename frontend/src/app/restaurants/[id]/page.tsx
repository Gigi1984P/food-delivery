'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useCart } from '@/app/cart/CartContext';

interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: string;
  category: string | null;
  isAvailable: boolean;
}

interface OpeningHour {
  day: string;
  open: string;
  close: string;
}

interface RestaurantDetail {
  id: number;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  lat: string | null;
  lng: string | null;
  deliveryRadiusKm: number | null;
  openingHours: OpeningHour[] | null;
  menuItems: MenuItem[];
}

const DAYS: Record<string, string> = {
  monday: 'Montag', tuesday: 'Dienstag', wednesday: 'Mittwoch',
  thursday: 'Donnerstag', friday: 'Freitag', saturday: 'Samstag', sunday: 'Sonntag',
};

function isOpenNow(openingHours: OpeningHour[] | null): boolean {
  if (!openingHours || openingHours.length === 0) return true;
  const now = new Date();
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = dayNames[now.getDay()];
  const current = now.getHours() * 60 + now.getMinutes();
  
  const todayHours = openingHours.find((h) => h.day === today);
  if (!todayHours) return false;
  
  const [openH, openM] = todayHours.open.split(':').map(Number);
  const [closeH, closeM] = todayHours.close.split(':').map(Number);
  const open = openH * 60 + openM;
  const close = closeH * 60 + closeM;
  
  return current >= open && current <= close;
}

export default function RestaurantDetailPage() {
  const params = useParams();
  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    fetch(`/api/restaurants/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setRestaurant(data.data);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!restaurant) return <p className="text-center py-20">Restaurant nicht gefunden.</p>;

  const openNow = isOpenNow(restaurant.openingHours);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">{restaurant.name}</h1>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${openNow ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {openNow ? '🟢 Geöffnet' : '🔴 Geschlossen'}
          </span>
        </div>
        {restaurant.description && <p className="text-gray-600 mb-2">{restaurant.description}</p>}
        {restaurant.address && <p className="text-gray-500 text-sm">📍 {restaurant.address}</p>}
        {restaurant.phone && <p className="text-gray-500 text-sm">📞 {restaurant.phone}</p>}
        {restaurant.deliveryRadiusKm && (
          <p className="text-gray-500 text-sm">🛵 Liefert im Umkreis von {restaurant.deliveryRadiusKm} km</p>
        )}
      </div>

      {restaurant.openingHours && restaurant.openingHours.length > 0 && (
        <div className="bg-white border rounded-lg p-4 mb-8">
          <h3 className="font-semibold mb-2">Öffnungszeiten</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            {restaurant.openingHours.map((h) => (
              <div key={h.day} className="flex justify-between">
                <span>{DAYS[h.day] || h.day}</span>
                <span>{h.open} – {h.close}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold mb-4">Menü</h2>
      {restaurant.menuItems.length === 0 ? (
        <p className="text-gray-500">Keine Gerichte vorhanden.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {restaurant.menuItems.map((item) => (
            <div key={item.id} className="border rounded-lg p-4 flex justify-between items-start bg-white">
              <div className="flex-1">
                <h3 className="font-semibold">{item.name}</h3>
                {item.description && <p className="text-gray-600 text-sm mt-1">{item.description}</p>}
                {item.category && <span className="text-xs text-gray-400 mt-1 inline-block">{item.category}</span>}
                <p className="text-lg font-bold text-blue-600 mt-2">{Number(item.price).toFixed(2)} €</p>
              </div>
              <button
                disabled={!item.isAvailable || !openNow}
                onClick={() =>
                  addItem(restaurant.id, restaurant.name, {
                    menuItemId: item.id,
                    name: item.name,
                    price: Number(item.price),
                    quantity: 1,
                  })
                }
                className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                + Hinzufügen
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
