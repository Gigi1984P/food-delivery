'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/app/cart/CartContext';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, totalPrice, clearCart } = useCart();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">Keine Bestellung im Warenkorb</h1>
        <Link href="/restaurants" className="text-blue-600 hover:underline">Zurück zu Restaurants</Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cart) return;
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Bitte melde dich an, um zu bestellen.');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          restaurantId: cart.restaurantId,
          items: cart.items.map((i) => ({
            menuItemId: i.menuItemId,
            quantity: i.quantity,
            unitPrice: i.price,
          })),
          deliveryAddress: address,
        }),
      });

      const data = await res.json();
      if (data.success) {
        clearCart();
        router.push('/order-success');
      } else {
        setError(data.error || 'Bestellung fehlgeschlagen');
      }
    } catch (err) {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Bestellung abschließen</h1>

      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h2 className="font-semibold mb-2">Zusammenfassung</h2>
        {cart.items.map((item) => (
          <div key={item.menuItemId} className="flex justify-between py-1">
            <span>{item.name} × {item.quantity}</span>
            <span>{(item.price * item.quantity).toFixed(2)} €</span>
          </div>
        ))}
        <div className="border-t mt-2 pt-2 flex justify-between font-bold text-lg">
          <span>Gesamt</span>
          <span>{totalPrice.toFixed(2)} €</span>
        </div>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Lieferadresse</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            rows={3}
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Musterstrasse 42, 12345 Berlin"
          />
        </div>

        <div className="flex gap-4">
          <Link href="/cart" className="flex-1 px-4 py-3 border rounded-lg text-center hover:bg-gray-50">
            ← Zurück
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
          >
            {loading ? 'Wird verarbeitet...' : 'Jetzt bestellen'}
          </button>
        </div>
      </form>
    </div>
  );
}
