'use client';

import Link from 'next/link';
import { useCart } from '@/app/cart/CartContext';
import { useAuth } from '@/app/auth/AuthContext';

export default function Navbar() {
  const { totalItems } = useCart();
  const { user, isLoggedIn, logout } = useAuth();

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
          {isLoggedIn ? (
            <>
              <Link href="/orders" className="text-gray-700 hover:text-blue-600 text-sm">Meine Bestellungen</Link>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">👤 {user?.name || user?.email}</span>
                <button
                  onClick={logout}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Abmelden
                </button>
              </div>
            </>
          ) : (
            <div className="flex gap-3">
              <Link href="/login" className="text-sm text-blue-600 hover:text-blue-800">Anmelden</Link>
              <Link href="/register" className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">Registrieren</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
