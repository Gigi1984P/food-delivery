'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/app/auth/AuthContext';
import { useRouter } from 'next/navigation';

interface Order {
  id: number;
  totalAmount: string;
  status: string;
  deliveryAddress: string | null;
  createdAt: string;
  restaurant: { name: string } | null;
}

export default function OrdersPage() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    loadOrders();
  }, [isLoggedIn, router]);

  async function loadOrders() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setOrders(data.data);
    } catch (e) {
      console.error('Failed to load orders:', e);
    } finally {
      setLoading(false);
    }
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-orange-100 text-orange-800',
    ready: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Meine Bestellungen</h1>
      {orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Noch keine Bestellungen.</p>
          <Link href="/restaurants" className="px-6 py-3 bg-blue-600 text-white rounded-lg">Restaurants entdecken</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border rounded-lg p-4 bg-white">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">Bestellung #{order.id}</p>
                  <p className="text-sm text-gray-600">{order.restaurant?.name || 'Restaurant'}</p>
                  <p className="text-sm text-gray-500">{order.deliveryAddress}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{Number(order.totalAmount).toFixed(2)} €</p>
                  <span className={`text-xs px-2 py-0.5 rounded ${statusColors[order.status]}`}>{order.status}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">{new Date(order.createdAt).toLocaleDateString('de-DE')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
