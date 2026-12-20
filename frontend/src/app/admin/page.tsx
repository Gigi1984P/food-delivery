'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';

interface Order { id: number; totalAmount: string; status: string; deliveryAddress: string | null; createdAt: string; user: any; restaurant: any; }
interface Restaurant { id: number; name: string; description: string | null; address: string | null; phone: string | null; isActive: boolean; isApproved: boolean; ownerId: number | null; createdAt: string; }
interface User { id: number; email: string; name: string | null; role: string; createdAt: string; }

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800',
  ready: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const nextStatus: Record<string, string | null> = {
  pending: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'delivered', delivered: null, cancelled: null,
};

export default function AdminDashboard() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const [tab, setTab] = useState<'orders' | 'restaurants' | 'users'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    loadData();
  }, [isLoggedIn, router]);

  async function loadData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [oRes, rRes, uRes] = await Promise.all([
        fetch('/api/admin/orders', { headers }),
        fetch('/api/restaurants', { headers }),
        fetch('/api/admin/users', { headers }),
      ]);
      const [oData, rData, uData] = await Promise.all([oRes.json(), rRes.json(), uRes.json()]);
      if (oData.success) setOrders(oData.data);
      if (rData.success) setRestaurants(rData.data);
      if (uData.success) setUsers(uData.data);
    } catch (e) {
      console.error('Failed to load admin data:', e);
    } finally {
      setLoading(false);
    }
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
        <div className="flex gap-2 mb-6">
          {(['orders', 'restaurants', 'users'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg font-medium ${tab === t ? 'bg-blue-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
            >
              {t === 'orders' ? `Bestellungen (${orders.length})` : t === 'restaurants' ? `Restaurants (${restaurants.length})` : `User (${users.length})`}
            </button>
          ))}
        </div>

        {tab === 'orders' && (
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr><th className="px-4 py-3 text-left">#ID</th><th className="px-4 py-3 text-left">Kunde</th><th className="px-4 py-3 text-left">Restaurant</th>
                    <th className="px-4 py-3 text-left">Betrag</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Aktion</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">#{order.id}</td>
                      <td className="px-4 py-3">{order.user?.name || order.user?.email || '–'}</td>
                      <td className="px-4 py-3">{order.restaurant?.name || '–'}</td>
                      <td className="px-4 py-3 font-medium">{Number(order.totalAmount).toFixed(2)} €</td>
                      <td className="px-4 py-3"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusColors[order.status]}`}>{order.status}</span></td>
                      <td className="px-4 py-3">
                        {nextStatus[order.status] ? (
                          <button onClick={() => updateOrderStatus(order.id, nextStatus[order.status]!)}
                            className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">→ {nextStatus[order.status]}</button>
                        ) : <span className="text-xs text-gray-400">Abgeschlossen</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'restaurants' && (
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr><th className="px-4 py-3 text-left">#ID</th><th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Freigabe</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Aktion</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {restaurants.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">#{r.id}</td>
                      <td className="px-4 py-3">{r.name}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${r.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {r.isApproved ? 'Freigegeben' : 'Ausstehend'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${r.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{r.isActive ? 'Aktiv' : 'Deaktiviert'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {!r.isApproved && (
                            <button onClick={() => approveRestaurant(r.id)}
                              className="text-xs px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700">Freigeben</button>
                          )}
                          <button onClick={() => toggleRestaurant(r.id, r.isActive)}
                            className="text-xs px-3 py-1 border rounded hover:bg-gray-100">{r.isActive ? 'Deaktivieren' : 'Aktivieren'}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr><th className="px-4 py-3 text-left">#ID</th><th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">E-Mail</th><th className="px-4 py-3 text-left">Rolle</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((u) => (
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
        )}
      </main>
    </div>
  );
}
