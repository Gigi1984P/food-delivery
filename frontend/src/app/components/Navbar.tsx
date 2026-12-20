'use client';

import Link from 'next/link';
import { useCart } from '@/app/cart/CartContext';
import { useAuth } from '@/app/auth/AuthContext';
import DarkModeToggle from './DarkModeToggle';

export default function Navbar() {
  const { totalItems } = useCart();
  const { isLoggedIn, user } = useAuth();

  // Eingeloggte User haben Sidebar – Navbar nur mit Logo, Warenkorb, Dark Mode
  if (isLoggedIn) {
    return (
      <nav className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 sticky top-0 z-40 lg:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">Food Delivery</Link>
          <div className="flex gap-4 items-center">
            {user?.role === 'customer' && (
              <Link href="/cart" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 relative">
                🛒
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}
            <DarkModeToggle />
          </div>
        </div>
      </nav>
    );
  }

  // Gäste: volle Navbar
  return (
    <nav className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">Food Delivery</Link>
        <div className="flex gap-6 items-center">
          <Link href="/restaurants" className="text-gray-700 dark:text-gray-300 hover:text-blue-600">Restaurants</Link>
          <Link href="/cart" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 relative">
            🛒 Warenkorb
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <DarkModeToggle />
          <div className="flex gap-3">
            <Link href="/login" className="text-sm text-blue-600 hover:text-blue-800">Anmelden</Link>
            <Link href="/register" className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">Registrieren</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
