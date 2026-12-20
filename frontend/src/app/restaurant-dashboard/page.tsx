'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';
import ImageUploader from '@/app/components/ImageUploader';

interface Order { id: number; totalAmount: string; status: string; deliveryAddress: string | null; createdAt: string; user: any; }
interface Restaurant {
  id: number; name: string; isApproved: boolean; isActive: boolean;
  imageUrl: string | null; bannerUrl: string | null;
  address: string | null; phone: string | null;
  deliveryTimeMin: number | null; deliveryTimeMax: number | null;
  description: string | null;
}
interface MenuItem { id: number; name: string; description: string | null; price: string; category: string | null; isAvailable: boolean; imageUrl: string | null; }

const DAYS = [
  { key: 'monday', label: 'Montag' }, { key: 'tuesday', label: 'Dienstag' },
  { key: 'wednesday', label: 'Mittwoch' }, { key: 'thursday', label: 'Donnerstag' },
  { key: 'friday', label: 'Freitag' }, { key: 'saturday', label: 'Samstag' },
  { key: 'sunday', label: 'Sonntag' },
];

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800', ready: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
  archived: 'bg-gray-100 text-gray-500',
};

const nextStatus: Record<string, string | null> = {
  pending: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'delivered', delivered: null, cancelled: null, archived: null,
};

export default function RestaurantDashboard() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [openingHours, setOpeningHours] = useState<Record<string, { open: string; close: string }>>({});
  const [tab, setTab] = useState<'orders' | 'menu' | 'settings'>('orders');
  const [orderFilter, setOrderFilter] = useState<'active' | 'delivered' | 'cancelled' | 'all'>('active');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '' });
  const [menuImageUrl, setMenuImageUrl] = useState('');
  const [settingsForm, setSettingsForm] = useState({ address: '', phone: '', description: '', deliveryTimeMin: 30, deliveryTimeMax: 60 });

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    if (user?.role !== 'restaurant') { router.push('/'); return; }
    loadData();
  }, [isLoggedIn, user, router]);

  async function loadData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch('/api/my-restaurant', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success && data.data.restaurant) {
        setRestaurant(data.data.restaurant);
        setOrders(data.data.orders || []);
        setMenuItems(data.data.menuItems || []);
        setSettingsForm({
          address: data.data.restaurant.address || '',
          phone: data.data.restaurant.phone || '',
          description: data.data.restaurant.description || '',
          deliveryTimeMin: data.data.restaurant.deliveryTimeMin || 30,
          deliveryTimeMax: data.data.restaurant.deliveryTimeMax || 60,
        });
        if (data.data.restaurant.openingHours) {
          const oh = Array.isArray(data.data.restaurant.openingHours) ? data.data.restaurant.openingHours : [];
          const map: Record<string, { open: string; close: string }> = {};
          oh.forEach((h: any) => { map[h.day] = { open: h.open, close: h.close }; });
          setOpeningHours(map);
        }
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function saveSettings() {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/restaurants/${restaurant.id}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (data.success) {
        alert('Einstellungen gespeichert!');
        setRestaurant(prev => prev ? { ...prev, ...settingsForm } : prev);
      }
    } catch (e) { console.error(e); }
  }

  async function saveOpeningHours() {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    const hours = Object.entries(openingHours).map(([day, times]) => ({ day, open: times.open, close: times.close }));
    try {
      const res = await fetch(`/api/restaurants/${restaurant.id}/hours`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ openingHours: hours }),
      });
      if (res.ok) alert('Öffnungszeiten gespeichert!');
    } catch (e) { console.error(e); }
  }

  async function updateRestaurantImage(field: 'imageUrl' | 'bannerUrl', url: string) {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/restaurants/${restaurant.id}/image`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ [field]: url }),
      });
      const data = await res.json();
      if (data.success) setRestaurant(prev => prev ? { ...prev, [field]: url } : prev);
    } catch (e) { console.error(e); }
  }

  async function addMenuItem(e: React.FormEvent) {
    e.preventDefault();
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/restaurants/${restaurant.id}/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, price: Number(form.price), imageUrl: menuImageUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setMenuItems(prev => [...prev, data.data]);
        setShowForm(false);
        setForm({ name: '', description: '', price: '', category: '' });
        setMenuImageUrl('');
      }
    } catch (e) { console.error(e); }
  }

  async function toggleMenuItem(id: number, current: boolean) {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/restaurants/${restaurant.id}/menu/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isAvailable: !current }),
      });
      const data = await res.json();
      if (data.success) setMenuItems(prev => prev.map(m => m.id === id ? { ...m, isAvailable: !current } : m));
    } catch (e) { console.error(e); }
  }

  async function updateOrderStatus(orderId: number, newStatus: string) {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (e) { console.error(e); }
  }

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'active') return ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status);
    if (orderFilter === 'delivered') return o.status === 'delivered' || o.status === 'archived';
    if (orderFilter === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  if (!restaurant) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <p className="text-gray-500 mb-4">Du hast noch kein Restaurant.</p>
      <Link href="/register-restaurant" className="px-6 py-3 bg-blue-600 text-white rounded-lg">Restaurant anmelden</Link>
    </div>
  );

  if (!restaurant.isApproved) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-yellow-600 mb-2">⏳ Dein Restaurant wartet auf Freigabe durch den Admin.</p>
        <p className="text-gray-500">Sobald freigegeben, kannst du Bestellungen empfangen.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          {restaurant.imageUrl && <img src={restaurant.imageUrl} alt="" className="w-16 h-16 rounded-lg object-cover" />}
          <div>
            <h1 className="text-2xl font-bold">{restaurant.name}</h1>
            <span className={`inline-flex mt-1 px-2 py-0.5 rounded text-xs font-medium ${restaurant.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {restaurant.isActive ? 'Aktiv' : 'Deaktiviert'}
            </span>
          </div>
        </div>
        <Link href="/" className="text-blue-600">← Zurück</Link>
      </div>

      <div className="flex gap-2 mb-6">
        {(['orders', 'menu', 'settings'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg font-medium ${tab === t ? 'bg-blue-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
          >
            {t === 'orders' ? `Bestellungen (${orders.length})` : t === 'menu' ? `Menü (${menuItems.length})` : 'Einstellungen'}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div>
          <div className="flex gap-2 mb-4">
            {(['active', 'delivered', 'cancelled', 'all'] as const).map((f) => (
              <button key={f} onClick={() => setOrderFilter(f)}
                className={`px-3 py-1 rounded text-sm ${orderFilter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {f === 'active' ? 'Aktiv' : f === 'delivered' ? 'Abgeschlossen' : f === 'cancelled' ? 'Storniert' : 'Alle'}
              </button>
            ))}
          </div>
          <div className="bg-white border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100"><tr><th className="px-4 py-3 text-left">#ID</th><th className="px-4 py-3 text-left">Kunde</th><th className="px-4 py-3 text-left">Betrag</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Aktion</th></tr></thead>
              <tbody className="divide-y">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3"><Link href={`/orders/${order.id}`} className="text-blue-600 hover:underline">#{order.id}</Link></td>
                    <td className="px-4 py-3">{order.user?.name || order.user?.email || '–'}</td>
                    <td className="px-4 py-3">{Number(order.totalAmount).toFixed(2)} €</td>
                    <td className="px-4 py-3"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusColors[order.status]}`}>{order.status}</span></td>
                    <td className="px-4 py-3">
                      {nextStatus[order.status] ? (
                        <button onClick={() => updateOrderStatus(order.id, nextStatus[order.status]!)}
                          className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >→ {nextStatus[order.status]}</button>
                      ) : <span className="text-xs text-gray-400">Fertig</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'menu' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Speisekarte</h2>
            <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm">
              {showForm ? 'Abbrechen' : '+ Gericht hinzufügen'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={addMenuItem} className="bg-white border rounded-lg p-4 mb-4 space-y-3">
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Name" required className="w-full border rounded px-3 py-2" />
              <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Beschreibung" className="w-full border rounded px-3 py-2" />
              <div className="flex gap-2">
                <input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="Preis (€)" required className="flex-1 border rounded px-3 py-2" />
                <input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Kategorie" className="flex-1 border rounded px-3 py-2" />
              </div>
              <ImageUploader label="Gericht-Bild" onUpload={setMenuImageUrl} />
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg">Speichern</button>
            </form>
          )}

          <div className="space-y-2">
            {menuItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-white border rounded-lg">
                <div className="flex items-center gap-4">
                  {item.imageUrl && <img src={item.imageUrl} alt="" className="w-16 h-16 rounded object-cover" />}
                  <div>
                    <p className="font-medium">{item.name} <span className="text-gray-400">({item.category || 'Keine Kategorie'})</span></p>
                    <p className="text-sm text-gray-600">{item.description || '–'} — <strong>{Number(item.price).toFixed(2)} €</strong></p>
                  </div>
                </div>
                <button onClick={() => toggleMenuItem(item.id, item.isAvailable)}
                  className={`text-xs px-3 py-1 rounded ${item.isAvailable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}
                >{item.isAvailable ? 'Verfügbar' : 'Nicht verfügbar'}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-white border rounded-lg p-6">
            <h3 className="font-semibold mb-4">Restaurant-Bilder</h3>
            <div className="grid grid-cols-2 gap-4">
              <ImageUploader label="Logo (Quadratisch)" currentUrl={restaurant.imageUrl} onUpload={(url) => updateRestaurantImage('imageUrl', url)} />
              <ImageUploader label="Banner (Breit)" currentUrl={restaurant.bannerUrl} onUpload={(url) => updateRestaurantImage('bannerUrl', url)} />
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h3 className="font-semibold mb-4">Restaurant-Details</h3>
            <div className="space-y-3">
              <input value={settingsForm.description} onChange={e => setSettingsForm(f => ({ ...f, description: e.target.value }))} placeholder="Beschreibung" className="w-full border rounded px-3 py-2" />
              <input value={settingsForm.address} onChange={e => setSettingsForm(f => ({ ...f, address: e.target.value }))} placeholder="Adresse" className="w-full border rounded px-3 py-2" />
              <input value={settingsForm.phone} onChange={e => setSettingsForm(f => ({ ...f, phone: e.target.value }))} placeholder="Telefonnummer" className="w-full border rounded px-3 py-2" />
              <div className="flex gap-2">
                <div className="flex-1"><label className="text-sm text-gray-500">Lieferzeit Min. (Min)</label><input type="number" value={settingsForm.deliveryTimeMin} onChange={e => setSettingsForm(f => ({ ...f, deliveryTimeMin: Number(e.target.value) }))} className="w-full border rounded px-3 py-2" /></div>
                <div className="flex-1"><label className="text-sm text-gray-500">Lieferzeit Max. (Min)</label><input type="number" value={settingsForm.deliveryTimeMax} onChange={e => setSettingsForm(f => ({ ...f, deliveryTimeMax: Number(e.target.value) }))} className="w-full border rounded px-3 py-2" /></div>
              </div>
              <button onClick={saveSettings} className="w-full py-2 bg-blue-600 text-white rounded-lg">Einstellungen speichern</button>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6">
            <h3 className="font-semibold mb-4">Öffnungszeiten</h3>
            <div className="space-y-3">
              {DAYS.map((day) => (
                <div key={day.key} className="flex items-center gap-3">
                  <span className="w-24 text-sm">{day.label}</span>
                  <input type="time" value={openingHours[day.key]?.open || '09:00'} onChange={e => setOpeningHours(prev => ({ ...prev, [day.key]: { ...prev[day.key], open: e.target.value } }))} className="border rounded px-2 py-1" />
                  <span className="text-gray-400">–</span>
                  <input type="time" value={openingHours[day.key]?.close || '22:00'} onChange={e => setOpeningHours(prev => ({ ...prev, [day.key]: { ...prev[day.key], close: e.target.value } }))} className="border rounded px-2 py-1" />
                </div>
              ))}
            </div>
            <button onClick={saveOpeningHours} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">Öffnungszeiten speichern</button>
          </div>
        </div>
      )}
    </div>
  );
}
