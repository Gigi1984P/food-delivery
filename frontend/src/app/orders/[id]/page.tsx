'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface OrderDetail {
  id: number; totalAmount: string; status: string; deliveryAddress: string | null;
  createdAt: string; updatedAt: string; shippingFee: string | null;
  paymentStatus: string | null; estimatedDelivery: string | null; userPhone: string | null;
  items: any[]; restaurant: any; user: any;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800', ready: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
  archived: 'bg-gray-100 text-gray-500',
};

const paymentColors: Record<string, string> = {
  pending: 'text-yellow-600', paid: 'text-green-600', failed: 'text-red-600', refunded: 'text-gray-500',
};

export default function OrderDetailPage() {
  const params = useParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch(`/api/orders/${params.id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (d.success) setOrder(d.data); })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;
  if (!order) return <div className="text-center py-20"><p>Bestellung nicht gefunden.</p><Link href="/orders" className="text-blue-600">← Zurück</Link></div>;

  const estimatedDelivery = order.estimatedDelivery
    ? new Date(order.estimatedDelivery).toLocaleString('de-DE')
    : null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Bestellung #{order.id}</h1>
        <Link href="/orders" className="text-blue-600">← Übersicht</Link>
      </div>

      <div className="bg-white border rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString('de-DE')} {new Date(order.createdAt).toLocaleTimeString('de-DE')}</p>
            <span className={`inline-flex mt-1 px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]}`}>{order.status}</span>
          </div>
          <p className="text-2xl font-bold">{Number(order.totalAmount).toFixed(2)} €</p>
        </div>

        {order.restaurant && <div className="mb-4"><p className="text-sm text-gray-500">Restaurant</p><p className="font-medium">{order.restaurant.name}</p></div>}
        {order.deliveryAddress && <div className="mb-4"><p className="text-sm text-gray-500">Lieferadresse</p><p>{order.deliveryAddress}</p></div>}
        {order.userPhone && <div className="mb-4"><p className="text-sm text-gray-500">Telefon</p><p>{order.userPhone}</p></div>}
        
        <div className="flex gap-6 mb-4">
          <div>
            <p className="text-sm text-gray-500">Zahlungsstatus</p>
            <p className={`font-medium ${paymentColors[order.paymentStatus || 'pending']}`}>{order.paymentStatus || 'pending'}</p>
          </div>
          {estimatedDelivery && (
            <div>
              <p className="text-sm text-gray-500">Geschätzte Lieferung</p>
              <p className="font-medium">{estimatedDelivery}</p>
            </div>
          )}
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-4">Bestellte Gerichte</h2>
      <div className="bg-white border rounded-lg overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead className="bg-gray-100"><tr><th className="px-4 py-3 text-left">Gericht</th><th className="px-4 py-3 text-left">Menge</th><th className="px-4 py-3 text-right">Preis</th></tr></thead>
          <tbody className="divide-y">
            {order.items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{item.name}</td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3 text-right">{Number(item.unitPrice).toFixed(2)} €</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
