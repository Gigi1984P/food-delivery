'use client';

import Link from 'next/link';
import { useCart } from '@/app/cart/CartContext';

export default function Navbar() {
  const { totalItems } = useCart();

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-blue-600">Food Delivery</Link>
        <div className="flex gap-6 items-center">
          <Link href="/restaurants" className="text-gray-700 hover:text-blue-600">Restaurants</Link>
          <Link href="/cart" className="text-gray-700 hover:text-blue-600 relative">
            🛒 Warenkorb
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <Link href="/admin" className="text-gray-500 hover:text-blue-600 text-sm">Admin</Link>
        </div>
      </div>
    </nav>
  );
}
