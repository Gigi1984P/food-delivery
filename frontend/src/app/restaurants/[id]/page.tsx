'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useCart } from '@/app/cart/CartContext';
import { useAuth } from '@/app/auth/AuthContext';

interface MenuItem { id: number; name: string; description: string | null; price: string; category: string | null; isAvailable: boolean; imageUrl?: string | null; }
interface OpeningHour { day: string; open: string; close: string; }
interface Review { id: number; rating: number; comment: string | null; createdAt: string; user: any; }

interface RestaurantDetail {
  id: number; name: string; description: string | null; address: string | null; phone: string | null;
  lat: string | null; lng: string | null; deliveryRadiusKm: number | null;
  deliveryTimeMin: number | null; deliveryTimeMax: number | null;
  openingHours: OpeningHour[] | null; menuItems: MenuItem[]; reviews?: Review[];
  imageUrl: string | null; bannerUrl: string | null;
  minOrderAmount: string | null; shippingFee: string | null;
  deliveryAreas?: { id: number; zipCode: string }[];
}

const DAYS: Record<string, string> = {
  monday: 'Montag', tuesday: 'Dienstag', wednesday: 'Mittwoch',
  thursday: 'Donnerstag', friday: 'Freitag', saturday: 'Samstag', sunday: 'Sonntag',
};

function isOpenNow(oh: OpeningHour[] | null): boolean {
  if (!oh || oh.length === 0) return true;
  const now = new Date();
  const dn = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = dn[now.getDay()];
  const cur = now.getHours() * 60 + now.getMinutes();
  const h = oh.find((x) => x.day === today);
  if (!h) return false;
  const [oh1, om1] = h.open.split(':').map(Number);
  const [ch1, cm1] = h.close.split(':').map(Number);
  return cur >= (oh1 * 60 + om1) && cur <= (ch1 * 60 + cm1);
}

function avgRating(reviews?: Review[]) {
  if (!reviews || reviews.length === 0) return 0;
  return (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
}

export default function RestaurantDetailPage() {
  const params = useParams();
  const { cart, addItem } = useCart();
  const { isLoggedIn, user } = useAuth();
  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', orderId: '' });
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/restaurants/${params.id}`)
      .then((r) => r.json())
      .then((data) => { if (data.success) setRestaurant(data.data); })
      .finally(() => setLoading(false));
  }, [params.id]);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ orderId: Number(reviewForm.orderId), rating: reviewForm.rating, comment: reviewForm.comment }),
      });
      const data = await res.json();
      if (data.success) {
        setShowReviewForm(false);
        setReviewForm({ rating: 5, comment: '', orderId: '' });
        fetch(`/api/restaurants/${params.id}`).then(r => r.json()).then(d => { if (d.success) setRestaurant(d.data); });
      }
    } catch (e) { console.error(e); }
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;
  if (!restaurant) return <p className="text-center py-20">Restaurant nicht gefunden.</p>;

  const openNow = isOpenNow(restaurant.openingHours);
  const avg = avgRating(restaurant.reviews);

  // Kategorien extrahieren
  const categories = [...new Set(restaurant.menuItems.map(m => m.category).filter(Boolean))];
  const filteredItems = activeCategory
    ? restaurant.menuItems.filter(m => m.category === activeCategory)
    : restaurant.menuItems;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {restaurant.bannerUrl && <img src={restaurant.bannerUrl} alt="" className="w-full h-48 object-cover rounded-lg mb-6" />}

      <div className="mb-8 flex items-start gap-4">
        {restaurant.imageUrl && <img src={restaurant.imageUrl} alt="" className="w-20 h-20 rounded-lg object-cover" />}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{restaurant.name}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${openNow ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {openNow ? '🟢 Geöffnet' : '🔴 Geschlossen'}
            </span>
          </div>
          {restaurant.description && <p className="text-gray-600 mb-2">{restaurant.description}</p>}
          {restaurant.address && <p className="text-gray-500 text-sm">📍 {restaurant.address}</p>}
          {restaurant.deliveryAreas && restaurant.deliveryAreas.length > 0 ? (
            <p className="text-gray-500 text-sm">🛵 Liefert an: {restaurant.deliveryAreas.map(a => a.zipCode).join(', ')}</p>
          ) : (
            restaurant.deliveryRadiusKm && <p className="text-gray-500 text-sm">🛵 Liefert im Umkreis von {restaurant.deliveryRadiusKm} km</p>
          )}
          {restaurant.deliveryTimeMin && restaurant.deliveryTimeMax && (
            <p className="text-gray-500 text-sm">⏱️ Lieferzeit: {restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} Min.</p>
          )}
          {restaurant.minOrderAmount && Number(restaurant.minOrderAmount) > 0 && (
            <p className="text-gray-500 text-sm">💶 Mindestbestellwert: {Number(restaurant.minOrderAmount).toFixed(2)} €</p>
          )}
          {restaurant.shippingFee && Number(restaurant.shippingFee) > 0 && (
            <p className="text-gray-500 text-sm">📦 Versandkosten: {Number(restaurant.shippingFee).toFixed(2)} €</p>
          )}
          {restaurant.reviews && restaurant.reviews.length > 0 && (
            <p className="text-yellow-600 text-sm font-medium">⭐ {avg} ({restaurant.reviews.length} Bewertungen)</p>
          )}
        </div>
      </div>

      {restaurant.openingHours && restaurant.openingHours.length > 0 && (
        <div className="bg-white border rounded-lg p-4 mb-8">
          <h3 className="font-semibold mb-2">Öffnungszeiten</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            {restaurant.openingHours.map((h) => (
              <div key={h.day} className="flex justify-between"><span>{DAYS[h.day] || h.day}</span><span>{h.open} – {h.close}</span></div>
            ))}
          </div>
        </div>
      )}

      {/* Kategorien Filter */}
      {categories.length > 0 && (
        <div className="flex gap-2 mb-4 flex-wrap">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-3 py-1 rounded-full text-sm ${activeCategory === null ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            Alle
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}
              className={`px-3 py-1 rounded-full text-sm ${activeCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <h2 className="text-xl font-bold mb-4">Menü</h2>
      {filteredItems.length === 0 ? (
        <p className="text-gray-500">Keine Gerichte in dieser Kategorie.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {filteredItems.map((item) => (
            <div key={item.id} className="border rounded-lg p-4 flex justify-between items-start bg-white">
              <div className="flex-1">
                <h3 className="font-semibold">{item.name}</h3>
                {item.description && <p className="text-gray-600 text-sm mt-1">{item.description}</p>}
                {item.imageUrl && <img src={item.imageUrl} alt="" className="w-16 h-16 object-cover rounded mt-2" />}
                <p className="text-lg font-bold text-blue-600 mt-2">{Number(item.price).toFixed(2)} €</p>
              </div>
              <button
                disabled={!item.isAvailable || !openNow}
                onClick={() => addItem(restaurant.id, restaurant.name, { menuItemId: item.id, name: item.name, price: Number(item.price), quantity: 1 })}
                className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                + Hinzufügen
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Reviews */}
      <div className="bg-white border rounded-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Bewertungen</h2>
          {isLoggedIn && user?.role === 'customer' && (
            <button onClick={() => setShowReviewForm(!showReviewForm)} className="text-sm px-3 py-1 bg-blue-600 text-white rounded">Bewerten</button>
          )}
        </div>

        {showReviewForm && (
          <form onSubmit={submitReview} className="space-y-3 mb-4 border-b pb-4">
            <div className="flex gap-2">
              <input value={reviewForm.orderId} onChange={e => setReviewForm(f => ({ ...f, orderId: e.target.value }))} placeholder="Bestellnummer (Order ID)" required className="flex-1 border rounded px-3 py-2" />
              <select value={reviewForm.rating} onChange={e => setReviewForm(f => ({ ...f, rating: Number(e.target.value) }))} className="border rounded px-3 py-2">
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} Sterne</option>)}
              </select>
            </div>
            <textarea value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} placeholder="Deine Bewertung..." rows={3} className="w-full border rounded px-3 py-2" />
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Absenden</button>
          </form>
        )}

        {!restaurant.reviews || restaurant.reviews.length === 0 ? (
          <p className="text-gray-500">Noch keine Bewertungen.</p>
        ) : (
          <div className="space-y-3">
            {restaurant.reviews.map((r) => (
              <div key={r.id} className="border-b last:border-0 pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-yellow-500">{'⭐'.repeat(r.rating)}</span>
                  <span className="text-gray-400 text-xs">{new Date(r.createdAt).toLocaleDateString('de-DE')}</span>
                </div>
                {r.comment && <p className="text-gray-600 text-sm">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
