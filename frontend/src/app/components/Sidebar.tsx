'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  { label: 'Mein Menü', href: '/restaurant-menu', icon: '🍴' },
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
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!isLoggedIn) return null;

  let navItems = customerNav;
  if (user?.role === 'restaurant') navItems = restaurantNav;
  if (user?.role === 'admin') navItems = adminNav;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-14 left-4 z-50 lg:hidden bg-slate-800 border border-slate-700 rounded-lg p-2 shadow-xl text-slate-200"
        aria-label="Menü"
      >
        ☰
      </button>

      <aside
        className={`fixed top-0 left-0 h-screen bg-slate-900 border-r border-slate-800 z-50 transition-transform duration-300 w-64
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-slate-800">
            <Link href="/" className="text-xl font-bold text-amber-400">Food Delivery</Link>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors"
              aria-label="Schließen"
            >
              ✕
            </button>
          </div>

          <div className="p-4 border-b border-slate-800">
            <p className="font-medium truncate text-slate-100">{user?.name || user?.email}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
          </div>

          <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-xl transition-colors ${
                    isActive
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span className="text-xl shrink-0">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button
              onClick={logout}
              className="flex items-center gap-3 text-slate-400 hover:bg-slate-800 hover:text-red-400 rounded-xl px-4 py-3 w-full transition-colors"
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