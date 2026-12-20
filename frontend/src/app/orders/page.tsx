'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';

interface Order { id: number; totalAmount: string; status: string; deliveryAddress: string | null; createdAt: string; updatedAt: string; estimatedDelivery: string | null; restaurantId: number; }

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800', ready: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
  archived: 'bg-gray-100 text-gray-500',
};

const statusSteps = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];

type SortField = 'date' | 'amount' | 'status';
type SortDir = 'asc' | 'desc';

export default function OrdersPage() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    loadOrders();
  }, [isLoggedIn, router]);

  async function loadOrders() {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { if (data.success) setOrders(data.data); })
      .finally(() => setLoading(false));
  }

  async function cancelOrder(orderId: number) {
    if (!confirm('Bestellung wirklich stornieren?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      const data = await res.json();
      if (data.success) setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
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

  const sortedOrders = [...orders].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'date') cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortField === 'amount') cmp = Number(a.totalAmount) - Number(b.totalAmount);
    if (sortField === 'status') cmp = a.status.localeCompare(b.status);
    return sortDir === 'asc' ? cmp : -cmp;
  });

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Meine Bestellungen</h1>
        <Link href="/restaurants" className="text-blue-600">Weiter bestellen →</Link>
      </div>

      <div className="flex gap-2 mb-4">
        <button onClick={() => toggleSort('date')} className={`text-sm px-3 py-1 rounded ${sortField === 'date' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          Datum {sortField === 'date' && (sortDir === 'asc' ? '↑' : '↓')}
        </button>
        <button onClick={() => toggleSort('amount')} className={`text-sm px-3 py-1 rounded ${sortField === 'amount' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          Betrag {sortField === 'amount' && (sortDir === 'asc' ? '↑' : '↓')}
        </button>
        <button onClick={() => toggleSort('status')} className={`text-sm px-3 py-1 rounded ${sortField === 'status' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          Status {sortField === 'status' && (sortDir === 'asc' ? '↑' : '↓')}
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">Noch keine Bestellungen.</p>
          <Link href="/restaurants" className="px-6 py-3 bg-blue-600 text-white rounded-lg">Restaurants entdecken</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedOrders.map((order) => {
            const currentStep = statusSteps.indexOf(order.status);
            const canCancel = order.status === 'pending' || order.status === 'confirmed';
            const eta = order.estimatedDelivery ? new Date(order.estimatedDelivery) : null;
            const etaText = eta ? `Geschätzte Lieferung: ${eta.toLocaleString('de-DE')}` : null;

            return (
              <div key={order.id} className="bg-white border rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Bestellung #{order.id} — {new Date(order.createdAt).toLocaleDateString('de-DE')}</p>
                    <p className="font-bold text-lg">{Number(order.totalAmount).toFixed(2)} €</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]}`}>{order.status}</span>
                    {canCancel && (
                      <button onClick={() => cancelOrder(order.id)} className="text-xs text-red-600 hover:underline">Stornieren</button>
                    )}
                  </div>
                </div>

                {etaText && order.status !== 'delivered' && order.status !== 'cancelled' && order.status !== 'archived' && (
                  <p className="text-sm text-blue-600 font-medium mb-3">⏱️ {etaText}</p>
                )}

                {order.status !== 'cancelled' && order.status !== 'archived' && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      {statusSteps.map((s) => <span key={s} className={statusSteps.indexOf(s) <= currentStep ? 'text-blue-600 font-medium' : ''}>
                        {s === 'pending' ? 'Empfangen' : s === 'confirmed' ? 'Bestätigt' : s === 'preparing' ? 'Zubereitung' : s === 'ready' ? 'Bereit' : 'Geliefert'}
                      </span>)}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: order.status === 'cancelled' ? '0%' : `${(currentStep / (statusSteps.length - 1)) * 100}%` }} />
                    </div>
                  </div>
                )}

                {order.deliveryAddress && <p className="text-sm text-gray-600">📍 {order.deliveryAddress}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
