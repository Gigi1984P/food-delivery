'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/app/auth/AuthContext';
import { useRouter } from 'next/navigation';

interface Restaurant {
  id: number;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  isActive: boolean;
}

interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: string;
  category: string | null;
  isAvailable: boolean;
}

interface Order {
  id: number;
  totalAmount: string;
  status: string;
  deliveryAddress: string | null;
  createdAt: string;
  user: { name: string | null; email: string } | null;
}

export default function RestaurantDashboard() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    loadData();
  }, [isLoggedIn, router]);

  async function loadData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      // Get user's restaurant
      const res = await fetch('/api/restaurants', { headers });
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        const myRestaurant = data.data[0]; // Simplification: first restaurant
        setRestaurant(myRestaurant);
        
        // Load menu
        const menuRes = await fetch(`/api/restaurants/${myRestaurant.id}/menu`);
        const menuData = await menuRes.json();
        if (menuData.success) setMenuItems(menuData.data);
        
        // Load orders
        const ordersRes = await fetch(`/api/admin/orders`, { headers });
        const ordersData = await ordersRes.json();
        if (ordersData.success) {
          setOrders(ordersData.data.filter((o: any) => o.restaurantId === myRestaurant.id));
        }
      }
    } catch (e) {
      console.error('Failed to load restaurant data:', e);
    } finally {
      setLoading(false);
    }
  }

  async function addMenuItem(e: React.FormEvent) {
    e.preventDefault();
    if (!restaurant) return;
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/restaurants/${restaurant.id}/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          name: fd.get('name'),
          description: fd.get('description'),
          price: fd.get('price'),
          category: fd.get('category'),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMenuItems((prev) => [...prev, data.data]);
        form.reset();
      }
    } catch (e) {
      console.error('Failed to add menu item:', e);
    }
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Restaurant Dashboard</h1>
        <Link href="/" className="text-blue-600">← Zurück</Link>
      </div>

      {restaurant ? (
        <div className="space-y-8">
          <div className="bg-white border rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">{restaurant.name}</h2>
            <p className="text-gray-600">{restaurant.description || 'Keine Beschreibung'}</p>
            <p className="text-gray-500 text-sm mt-2">📍 {restaurant.address || '–'} | 📞 {restaurant.phone || '–'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Menü verwalten</h3>
              <form onSubmit={addMenuItem} className="space-y-3 mb-4">
                <input name="name" placeholder="Name" required className="w-full border rounded px-3 py-2" />
                <input name="description" placeholder="Beschreibung" className="w-full border rounded px-3 py-2" />
                <div className="flex gap-2">
                  <input name="price" type="number" step="0.01" placeholder="Preis" required className="flex-1 border rounded px-3 py-2" />
                  <input name="category" placeholder="Kategorie" className="flex-1 border rounded px-3 py-2" />
                </div>
                <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Hinzufügen</button>
              </form>
              <div className="space-y-2">
                {menuItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span>{item.name} – {Number(item.price).toFixed(2)} €</span>
                    <span className="text-xs text-gray-500">{item.category}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Eingehende Bestellungen</h3>
              {orders.length === 0 ? (
                <p className="text-gray-500">Keine Bestellungen.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div key={order.id} className="border rounded p-3">
                      <div className="flex justify-between">
                        <span className="font-medium">#{order.id}</span>
                        <span className="text-sm px-2 py-0.5 bg-yellow-100 rounded">{order.status}</span>
                      </div>
                      <p className="text-sm text-gray-600">{order.user?.name || order.user?.email}</p>
                      <p className="text-sm font-medium">{Number(order.totalAmount).toFixed(2)} €</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <p>Kein Restaurant gefunden. Bitte erstelle zuerst eines.</p>
      )}
    </div>
  );
}
