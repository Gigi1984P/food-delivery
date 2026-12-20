import Link from 'next/link';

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

async function getStats(): Promise<AdminStats | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/admin/stats`, { next: { revalidate: 10 } });
    const data = await res.json();
    return data.data || null;
  } catch {
    return null;
  }
}

async function getOrders(): Promise<Order[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/admin/orders`, { next: { revalidate: 10 } });
    const data = await res.json();
    return data.data || [];
  } catch {
    return [];
  }
}

export default async function AdminDashboard() {
  const stats = await getStats();
  const orders = await getOrders();

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-orange-100 text-orange-800',
    ready: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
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
                    <th className="px-4 py-3 text-left font-medium">Gerichte</th>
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
                        {order.items?.length || 0} Gerichte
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
