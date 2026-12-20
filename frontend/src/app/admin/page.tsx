'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';

interface Order { id: number; totalAmount: string; status: string; deliveryAddress: string | null; createdAt: string; user: any; restaurant: any; paymentStatus: string | null; }
interface Restaurant { id: number; name: string; isActive: boolean; isApproved: boolean; createdAt: string; }
interface User { id: number; email: string; name: string | null; role: string; createdAt: string; }
interface Coupon { id: number; code: string; discountPercent: number; validUntil: string; usageCount: number | null; maxUsage: number | null; active: boolean; }
interface Notification { id: number; type: string; title: string; message: string | null; read: boolean; createdAt: string; }

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800', ready: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
  archived: 'bg-gray-100 text-gray-500',
};

const paymentColors: Record<string, string> = {
  pending: 'text-yellow-600', paid: 'text-green-600', failed: 'text-red-600', refunded: 'text-gray-500',
};

const nextStatus: Record<string, string | null> = {
  pending: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'delivered', delivered: null, cancelled: null, archived: null,
};

export default function AdminDashboard() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [tab, setTab] = useState<'orders' | 'restaurants' | 'users' | 'stats' | 'coupons' | 'notifications'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: '', discountPercent: 10, validUntil: '', maxUsage: 100 });
  
  // Pagination
  const [orderPage, setOrderPage] = useState(1);
  const [restaurantPage, setRestaurantPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    loadData();
  }, [isLoggedIn, router]);

  async function loadData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [oRes, rRes, uRes, cRes, nRes] = await Promise.all([
        fetch('/api/admin/orders', { headers }),
        fetch('/api/restaurants', { headers }),
        fetch('/api/admin/users', { headers }),
        fetch('/api/coupons', { headers }),
        fetch('/api/notifications', { headers }),
      ]);
      const [oData, rData, uData, cData, nData] = await Promise.all([oRes.json(), rRes.json(), uRes.json(), cRes.json(), nRes.json()]);
      if (oData.success) setOrders(oData.data);
      if (rData.success) setRestaurants(rData.data);
      if (uData.success) setUsers(uData.data);
      if (cData.success) setCoupons(cData.data);
      if (nData.success) setNotifications(nData.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function archiveOrder(orderId: number) {
    if (!confirm('Bestellung archivieren?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'archived' }),
      });
      const data = await res.json();
      if (data.success) setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'archived' } : o));
    } catch (e) { console.error(e); }
  }

  async function markNotificationRead(id: number) {
    const token = localStorage.getItem('token');
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id }),
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (e) { console.error(e); }
  }

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(couponForm),
      });
      const data = await res.json();
      if (data.success) {
        setCoupons(prev => [...prev, data.data]);
        setShowCouponForm(false);
        setCouponForm({ code: '', discountPercent: 10, validUntil: '', maxUsage: 100 });
      }
    } catch (e) { console.error(e); }
  }

  async function toggleRestaurant(id: number, current: boolean) {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/restaurants/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !current }),
      });
      const data = await res.json();
      if (data.success) setRestaurants(prev => prev.map(r => r.id === id ? { ...r, isActive: !current } : r));
    } catch (e) { console.error(e); }
  }

  async function approveRestaurant(id: number) {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/restaurants/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isApproved: true, isActive: true }),
      });
      const data = await res.json();
      if (data.success) setRestaurants(prev => prev.map(r => r.id === id ? { ...r, isApproved: true, isActive: true } : r));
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

  // Pagination helpers
  const paginate = (items: any[], page: number) => items.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const totalPages = (items: any[]) => Math.ceil(items.length / ITEMS_PER_PAGE);

  const totalRevenue = orders.filter(o => o.status !== 'cancelled' && o.status !== 'archived').reduce((s, o) => s + Number(o.totalAmount), 0);
  const deliveredCount = orders.filter(o => o.status === 'delivered').length;
  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const avgOrder = orders.filter(o => o.status !== 'archived').length > 0 ? (totalRevenue / orders.filter(o => o.status !== 'archived').length).toFixed(2) : '0.00';

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
  const dailyRevenue = last7Days.map((day) => {
    const sum = orders.filter(o => o.createdAt.startsWith(day) && o.status !== 'cancelled' && o.status !== 'archived').reduce((s, o) => s + Number(o.totalAmount), 0);
    return { day: day.slice(5), sum };
  });
  const maxDaily = Math.max(...dailyRevenue.map((d) => d.sum), 1);

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <Link href="/" className="text-blue-600">← Zurück</Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6 flex-wrap">
          {(['orders', 'restaurants', 'users', 'stats', 'coupons', 'notifications'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg font-medium ${tab === t ? 'bg-blue-600 text-white' : 'bg-white border hover:bg-gray-50'} relative`}
            >
              {t === 'orders' ? 'Bestellungen' : t === 'restaurants' ? 'Restaurants' : t === 'users' ? 'User' : t === 'stats' ? 'Statistiken' : t === 'coupons' ? 'Coupons' : 'Benachrichtigungen'}
              {t === 'notifications' && unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{unreadCount}</span>
              )}
            </button>
          ))}
        </div>

        {tab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border rounded-lg p-4"><p className="text-gray-500 text-sm">Umsatz</p><p className="text-2xl font-bold">{totalRevenue.toFixed(2)} €</p></div>
              <div className="bg-white border rounded-lg p-4"><p className="text-gray-500 text-sm">Geliefert</p><p className="text-2xl font-bold">{deliveredCount}</p></div>
              <div className="bg-white border rounded-lg p-4"><p className="text-gray-500 text-sm">Ausstehend</p><p className="text-2xl font-bold">{pendingCount}</p></div>
              <div className="bg-white border rounded-lg p-4"><p className="text-gray-500 text-sm">Ø Bestellwert</p><p className="text-2xl font-bold">{avgOrder} €</p></div>
            </div>
            <div className="bg-white border rounded-lg p-6">
              <h3 className="font-semibold mb-4">Umsatz letzte 7 Tage</h3>
              <div className="flex items-end gap-3 h-40">
                {dailyRevenue.map((d) => (
                  <div key={d.day} className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-blue-600 rounded-t" style={{ height: `${(d.sum / maxDaily) * 100}%`, minHeight: d.sum > 0 ? '4px' : '0' }} />
                    <p className="text-xs text-gray-500 mt-1">{d.day}</p>
                    <p className="text-xs font-medium">{d.sum.toFixed(0)}€</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="bg-white border rounded-lg overflow-hidden">
            {notifications.length === 0 ? (
              <p className="p-8 text-center text-gray-500">Keine Benachrichtigungen.</p>
            ) : (
              <div className="divide-y">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-4 ${n.read ? 'bg-gray-50' : 'bg-blue-50'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{n.title}</p>
                        {n.message && <p className="text-sm text-gray-600">{n.message}</p>}
                        <p className="text-xs text-gray-400">{new Date(n.createdAt).toLocaleString('de-DE')}</p>
                      </div>
                      {!n.read && (
                        <button onClick={() => markNotificationRead(n.id)} className="text-xs px-3 py-1 bg-blue-600 text-white rounded">Als gelesen markieren</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'coupons' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Gutscheine</h2>
              <button onClick={() => setShowCouponForm(!showCouponForm)} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm">{showCouponForm ? 'Abbrechen' : '+ Neuen Coupon'}</button>
            </div>

            {showCouponForm && (
              <form onSubmit={createCoupon} className="bg-white border rounded-lg p-4 mb-4 space-y-3">
                <input value={couponForm.code} onChange={e => setCouponForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="Code (z.B. SAVE10)" required className="w-full border rounded px-3 py-2" />
                <div className="flex gap-2">
                  <input type="number" value={couponForm.discountPercent} onChange={e => setCouponForm(f => ({ ...f, discountPercent: Number(e.target.value) }))} placeholder="Rabatt %" required className="flex-1 border rounded px-3 py-2" />
                  <input type="number" value={couponForm.maxUsage} onChange={e => setCouponForm(f => ({ ...f, maxUsage: Number(e.target.value) }))} placeholder="Max. Verwendungen" className="flex-1 border rounded px-3 py-2" />
                </div>
                <input type="date" value={couponForm.validUntil} onChange={e => setCouponForm(f => ({ ...f, validUntil: e.target.value }))} required className="w-full border rounded px-3 py-2" />
                <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg">Erstellen</button>
              </form>
            )}

            <div className="bg-white border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-100"><tr><th className="px-4 py-3 text-left">Code</th><th className="px-4 py-3 text-left">Rabatt</th><th className="px-4 py-3 text-left">Verwendet</th><th className="px-4 py-3 text-left">Gültig bis</th></tr></thead>
                <tbody className="divide-y">
                  {coupons.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono">{c.code}</td>
                      <td className="px-4 py-3">{c.discountPercent}%</td>
                      <td className="px-4 py-3">{c.usageCount || 0} / {c.maxUsage || '∞'}</td>
                      <td className="px-4 py-3">{new Date(c.validUntil).toLocaleDateString('de-DE')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div>
            <div className="bg-white border rounded-lg overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr><th className="px-4 py-3 text-left">#ID</th><th className="px-4 py-3 text-left">Kunde</th><th className="px-4 py-3 text-left">Restaurant</th><th className="px-4 py-3 text-left">Betrag</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Zahlung</th><th className="px-4 py-3 text-left">Aktion</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {paginate(orders, orderPage).map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3"><Link href={`/orders/${order.id}`} className="text-blue-600 hover:underline">#{order.id}</Link></td>
                        <td className="px-4 py-3">{order.user?.name || order.user?.email || '–'}</td>
                        <td className="px-4 py-3">{order.restaurant?.name || '–'}</td>
                        <td className="px-4 py-3 font-medium">{Number(order.totalAmount).toFixed(2)} €</td>
                        <td className="px-4 py-3"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusColors[order.status]}`}>{order.status}</span></td>
                        <td className="px-4 py-3"><span className={`text-xs font-medium ${paymentColors[order.paymentStatus || 'pending']}`}>{order.paymentStatus || 'pending'}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            {nextStatus[order.status] ? <button onClick={() => updateOrderStatus(order.id, nextStatus[order.status]!)} className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">→ {nextStatus[order.status]}</button> : <span className="text-xs text-gray-400">Abgeschlossen</span>}
                            {order.status === 'delivered' && <button onClick={() => archiveOrder(order.id)} className="text-xs px-2 py-1 bg-gray-200 text-gray-600 rounded hover:bg-gray-300">Archivieren</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button onClick={() => setOrderPage(p => Math.max(1, p - 1))} disabled={orderPage === 1} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">← Vorherige</button>
              <span className="text-sm">Seite {orderPage} von {totalPages(orders)}</span>
              <button onClick={() => setOrderPage(p => Math.min(totalPages(orders), p + 1))} disabled={orderPage >= totalPages(orders)} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">Nächste →</button>
            </div>
          </div>
        )}

        {tab === 'restaurants' && (
          <div>
            <div className="bg-white border rounded-lg overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100"><tr><th className="px-4 py-3 text-left">#ID</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Freigabe</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Aktion</th></tr></thead>
                  <tbody className="divide-y">
                    {paginate(restaurants, restaurantPage).map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">#{r.id}</td>
                        <td className="px-4 py-3">{r.name}</td>
                        <td className="px-4 py-3"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${r.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{r.isApproved ? 'Freigegeben' : 'Ausstehend'}</span></td>
                        <td className="px-4 py-3"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${r.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{r.isActive ? 'Aktiv' : 'Deaktiviert'}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            {!r.isApproved && <button onClick={() => approveRestaurant(r.id)} className="text-xs px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700">Freigeben</button>}
                            <button onClick={() => toggleRestaurant(r.id, r.isActive)} className="text-xs px-3 py-1 border rounded hover:bg-gray-100">{r.isActive ? 'Deaktivieren' : 'Aktivieren'}</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button onClick={() => setRestaurantPage(p => Math.max(1, p - 1))} disabled={restaurantPage === 1} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">← Vorherige</button>
              <span className="text-sm">Seite {restaurantPage} von {totalPages(restaurants)}</span>
              <button onClick={() => setRestaurantPage(p => Math.min(totalPages(restaurants), p + 1))} disabled={restaurantPage >= totalPages(restaurants)} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">Nächste →</button>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div>
            <div className="bg-white border rounded-lg overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100"><tr><th className="px-4 py-3 text-left">#ID</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">E-Mail</th><th className="px-4 py-3 text-left">Rolle</th></tr></thead>
                  <tbody className="divide-y">
                    {paginate(users, userPage).map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">#{u.id}</td>
                        <td className="px-4 py-3">{u.name || '–'}</td>
                        <td className="px-4 py-3">{u.email}</td>
                        <td className="px-4 py-3"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : u.role === 'restaurant' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'}`}>{u.role}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button onClick={() => setUserPage(p => Math.max(1, p - 1))} disabled={userPage === 1} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">← Vorherige</button>
              <span className="text-sm">Seite {userPage} von {totalPages(users)}</span>
              <button onClick={() => setUserPage(p => Math.min(totalPages(users), p + 1))} disabled={userPage >= totalPages(users)} className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50">Nächste →</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
