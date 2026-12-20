'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';

interface AdminStats {
  totalOrders: number;
  totalRestaurants: number;
  totalUsers: number;
  totalMenuItems: number;
  totalRevenue: number;
  statusCounts: { status: string; count: number }[];
}

interface Order {
  id: number;
  totalAmount: string;
  status: string;
  deliveryAddress: string | null;
  createdAt: string;
  user: { id: number; email: string; name: string | null } | null;
  restaurant: { id: number; name: string } | null;
  items: any[];
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800',
  ready: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const nextStatus: Record<string, string | null> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'delivered',
  delivered: null,
  cancelled: null,
};

export default function AdminDashboard() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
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
    try {
      const token = localStorage.getItem('token');
      const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const [statsRes, ordersRes] = await Promise.all([
        fetch('/api/admin/stats', { headers: authHeaders }),
        fetch('/api/admin/orders', { headers: authHeaders }),
      ]);
      const statsData = await statsRes.json();
      const ordersData = await ordersRes.json();
      if (statsData.success) setStats(statsData.data);
      if (ordersData.success) setOrders(ordersData.data);
    } catch (e) {
      console.error('Failed to load admin data:', e);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(orderId: number, newStatus: string) {
    try {
      const token = localStorage.getItem('token');
      const patchHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) patchHeaders['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: patchHeaders,
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      }
    } catch (e) {
      console.error('Status update failed:', e);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <Link href="/" className="text-blue-600 hover:underline">← Zurück</Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {stats ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <StatCard title="Bestellungen" value={stats.totalOrders} />
            <StatCard title="Restaurants" value={stats.totalRestaurants} />
            <StatCard title="User" value={stats.totalUsers} />
            <StatCard title="Gerichte" value={stats.totalMenuItems} />
            <StatCard title="Umsatz" value={`${stats.totalRevenue.toFixed(2)} €`} />
          </div>
        ) : (
          <p className="text-red-600 mb-8">Statistiken konnten nicht geladen werden.</p>
        )}

        <h2 className="text-xl font-bold mb-4">Bestellungen</h2>
        {orders.length === 0 ? (
          <p className="text-gray-500">Keine Bestellungen vorhanden.</p>
        ) : (
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">#ID</th>
                    <th className="px-4 py-3 text-left font-medium">Kunde</th>
                    <th className="px-4 py-3 text-left font-medium">Restaurant</th>
                    <th className="px-4 py-3 text-left font-medium">Betrag</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Adresse</th>
                    <th className="px-4 py-3 text-left font-medium">Datum</th>
                    <th className="px-4 py-3 text-left font-medium">Aktion</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">#{order.id}</td>
                      <td className="px-4 py-3">{order.user?.name || order.user?.email || '–'}</td>
                      <td className="px-4 py-3">{order.restaurant?.name || '–'}</td>
                      <td className="px-4 py-3 font-medium">{Number(order.totalAmount).toFixed(2)} €</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusColors[order.status] || 'bg-gray-100 text-gray-800'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-[200px] truncate">{order.deliveryAddress || '–'}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('de-DE')}
                      </td>
                      <td className="px-4 py-3">
                        {nextStatus[order.status] ? (
                          <button
                            onClick={() => updateStatus(order.id, nextStatus[order.status]!)}
                            className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          >
                            → {nextStatus[order.status]}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">Abgeschlossen</span>
                        )}
                      </td>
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

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="bg-white border rounded-lg p-4">
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
