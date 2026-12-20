'use client';

import Link from 'next/link';
import { useCart } from './CartContext';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, totalPrice } = useCart();

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-2xl text-gray-400 mb-4">🛒</p>
        <h1 className="text-2xl font-bold mb-2">Dein Warenkorb ist leer</h1>
        <p className="text-gray-500 mb-6">Entdecke Restaurants und füge leckere Gerichte hinzu.</p>
        <Link href="/restaurants" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Restaurants entdecken
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Warenkorb – {cart.restaurantName}</h1>

      <div className="space-y-4 mb-8">
        {cart.items.map((item) => (
          <div key={item.menuItemId} className="border rounded-lg p-4 flex items-center justify-between bg-white">
            <div className="flex-1">
              <h3 className="font-semibold">{item.name}</h3>
              <p className="text-blue-600 font-medium">{item.price.toFixed(2)} €</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                className="w-8 h-8 rounded-full border hover:bg-gray-100 flex items-center justify-center"
              >
                -
              </button>
              <span className="w-8 text-center font-medium">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                className="w-8 h-8 rounded-full border hover:bg-gray-100 flex items-center justify-center"
              >
                +
              </button>
              <button
                onClick={() => removeItem(item.menuItemId)}
                className="ml-4 text-red-500 hover:text-red-700 text-sm"
              >
                Entfernen
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t pt-6 flex items-center justify-between">
        <div>
          <p className="text-gray-600">Gesamtsumme</p>
          <p className="text-3xl font-bold">{totalPrice.toFixed(2)} €</p>
        </div>
        <Link
          href="/checkout"
          className="px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-lg"
        >
          Zur Kasse →
        </Link>
      </div>
    </div>
  );
}
