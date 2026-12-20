'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const customerNav: NavItem[] = [
  { label: 'Restaurants', href: '/restaurants', icon: '🍽️' },
  { label: 'Meine Bestellungen', href: '/orders', icon: '📦' },
  { label: 'Warenkorb', href: '/cart', icon: '🛒' },
  { label: 'Einstellungen', href: '/profile', icon: '⚙️' },
];

const restaurantNav: NavItem[] = [
  { label: 'Bestellungen', href: '/restaurant-dashboard', icon: '📊' },
  { label: 'Mein Menü', href: '/restaurant-dashboard?tab=menu', icon: '🍴' },
  { label: 'Meine Bestellungen', href: '/orders', icon: '📦' },
  { label: 'Einstellungen', href: '/profile', icon: '⚙️' },
];

const adminNav: NavItem[] = [
  { label: 'Admin', href: '/admin', icon: '🛡️' },
  { label: 'Restaurants', href: '/restaurants', icon: '🍽️' },
  { label: 'Meine Bestellungen', href: '/orders', icon: '📦' },
  { label: 'Einstellungen', href: '/profile', icon: '⚙️' },
];

export default function Sidebar() {
  const { user, logout, isLoggedIn } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!isLoggedIn) return null;

  let navItems = customerNav;
  if (user?.role === 'restaurant') navItems = restaurantNav;
  if (user?.role === 'admin') navItems = adminNav;

  function isItemActive(item: NavItem): boolean {
    const itemPath = item.href.split('?')[0];
    const itemParams = item.href.includes('?') ? new URLSearchParams(item.href.split('?')[1]) : new URLSearchParams();
    
    // Base pathname match
    if (pathname !== itemPath && !pathname.startsWith(itemPath + '/')) return false;
    
    // If item has query params, check them
    for (const [key, value] of itemParams.entries()) {
      if (searchParams.get(key) !== value) return false;
    }
    
    // Special case: /restaurant-dashboard Bestellungen should NOT be active when tab=menu
    if (itemPath === '/restaurant-dashboard' && !itemParams.get('tab')) {
      if (searchParams.get('tab') === 'menu') return false;
    }
    
    return true;
  }

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile toggle button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-14 left-4 z-50 lg:hidden bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-2 shadow-lg"
        aria-label="Menü"
      >
        ☰
      </button>

      <aside
        className={`fixed top-0 left-0 h-screen bg-white dark:bg-gray-900 border-r dark:border-gray-700 z-50 transition-transform duration-300 w-64
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
            <Link href="/" className="text-xl font-bold text-blue-600">Food Delivery</Link>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Schließen"
            >
              ✕
            </button>
          </div>

          {/* User info */}
          <div className="p-4 border-b dark:border-gray-700">
            <p className="font-medium truncate">{user?.name || user?.email}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = isItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20'
                      : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="text-xl shrink-0">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t dark:border-gray-700">
            <button
              onClick={logout}
              className="flex items-center gap-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg px-4 py-3 w-full transition-colors"
            >
              <span className="text-xl">🚪</span>
              <span>Abmelden</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
