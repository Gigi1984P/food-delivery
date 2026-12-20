'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/app/cart/CartContext';
import { useRouter } from 'next/navigation';

interface Address {
  id: number;
  label: string | null;
  street: string;
  city: string;
  zipCode: string;
  isDefault: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, totalPrice, clearCart } = useCart();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [manualAddress, setManualAddress] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetch('/api/me/addresses', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => {
          if (d.success) {
            setAddresses(d.data);
            const def = d.data.find((a: Address) => a.isDefault);
            if (def) setSelectedAddressId(def.id);
          }
        });
    }
  }, []);

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">Keine Bestellung im Warenkorb</h1>
        <Link href="/restaurants" className="text-blue-600 hover:underline">Zurück zu Restaurants</Link>
      </div>
    );
  }

  const selectedAddress = addresses.find(a => a.id === selectedAddressId);
  const deliveryAddress = selectedAddress
    ? `${selectedAddress.street}, ${selectedAddress.zipCode} ${selectedAddress.city}`
    : manualAddress;

  const subtotal = totalPrice;
  const discountAmount = subtotal * (discount / 100);
  const finalTotal = subtotal - discountAmount;

  async function applyCoupon() {
    if (!couponCode) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` },
        body: JSON.stringify({ code: couponCode, orderId: 0 }),
      });
      const data = await res.json();
      if (data.success) setDiscount(data.data.discountPercent);
      else setError(data.error || 'Ungültiger Code');
    } catch (e) { setError('Fehler beim Prüfen'); }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cart) return;
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) { setError('Bitte melde dich an.'); setLoading(false); return; }
      if (!deliveryAddress) { setError('Bitte wähle oder gib eine Lieferadresse an.'); setLoading(false); return; }

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          restaurantId: cart.restaurantId,
          items: cart.items.map((i) => ({ menuItemId: i.menuItemId, name: i.name, price: i.price, quantity: i.quantity })),
          deliveryAddress,
          userAddressId: selectedAddressId,
        }),
      });

      const data = await res.json();
      if (data.success && data.url) {
        clearCart();
        window.location.href = data.url;
      } else if (data.success) {
        clearCart();
        router.push('/order-success');
      } else {
        setError(data.error || 'Bestellung fehlgeschlagen');
      }
    } catch { setError('Netzwerkfehler'); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Bestellung abschließen</h1>

      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h2 className="font-semibold mb-2">Zusammenfassung</h2>
        {cart.items.map((item) => (
          <div key={item.menuItemId} className="flex justify-between py-1">
            <span>{item.name} × {item.quantity}</span><span>{(item.price * item.quantity).toFixed(2)} €</span>
          </div>
        ))}
        <div className="border-t mt-2 pt-2 flex justify-between"><span>Zwischensumme</span><span>{subtotal.toFixed(2)} €</span></div>
        {discount > 0 && <div className="flex justify-between text-green-600"><span>Rabatt ({discount}%)</span><span>-{discountAmount.toFixed(2)} €</span></div>}
        <div className="border-t mt-2 pt-2 flex justify-between font-bold text-lg"><span>Gesamt</span><span>{finalTotal.toFixed(2)} €</span></div>
      </div>

      <div className="flex gap-2 mb-4">
        <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Gutscheincode" className="flex-1 border rounded-lg px-3 py-2" />
        <button onClick={applyCoupon} className="px-4 py-2 bg-gray-600 text-white rounded-lg">Einlösen</button>
      </div>

      {/* Adressen */}
      <div className="bg-white border rounded-lg p-4 mb-4">
        <h3 className="font-semibold mb-3">Lieferadresse</h3>
        {addresses.length > 0 && (
          <div className="space-y-2 mb-4">
            {addresses.map((addr) => (
              <label key={addr.id} className={`flex items-center gap-3 p-3 rounded border cursor-pointer ${selectedAddressId === addr.id ? 'border-blue-600 bg-blue-50' : 'hover:bg-gray-50'}`}>
                <input type="radio" name="address" checked={selectedAddressId === addr.id} onChange={() => { setSelectedAddressId(addr.id); setManualAddress(''); }} />
                <div>
                  <p className="font-medium">{addr.label || 'Adresse'} {addr.isDefault && <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">Standard</span>}</p>
                  <p className="text-sm text-gray-600">{addr.street}, {addr.zipCode} {addr.city}</p>
                </div>
              </label>
            ))}
            <label className={`flex items-center gap-3 p-3 rounded border cursor-pointer ${selectedAddressId === null ? 'border-blue-600 bg-blue-50' : 'hover:bg-gray-50'}`}>
              <input type="radio" name="address" checked={selectedAddressId === null} onChange={() => setSelectedAddressId(null)} />
              <span>Andere Adresse</span>
            </label>
          </div>
        )}
        {(!addresses.length || selectedAddressId === null) && (
          <textarea value={manualAddress} onChange={e => setManualAddress(e.target.value)} required={selectedAddressId === null} rows={3}
            className="w-full border rounded-lg px-3 py-2" placeholder="Straße, PLZ, Stadt" />
        )}
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-4">
          <Link href="/cart" className="flex-1 px-4 py-3 border rounded-lg text-center hover:bg-gray-50">Zurück zum Warenkorb</Link>
          <button type="submit" disabled={loading} className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400">
            {loading ? 'Wird verarbeitet...' : 'Mit Stripe zahlen'}
          </button>
        </div>
      </form>
    </div>
  );
}
