'use client';

import Link from 'next/link';
import { useCart } from '@/app/cart/CartContext';
import { useAuth } from '@/app/auth/AuthContext';
import LanguageSwitcher from './LanguageSwitcher';
import { useI18n } from '@/lib/i18n';

export default function Navbar() {
  const { totalItems } = useCart();
  const { isLoggedIn, user } = useAuth();
  const { t } = useI18n();

  // Eingeloggte User haben Sidebar – Navbar nur mit Logo, Warenkorb
  if (isLoggedIn) {
    return (
      <nav className="bg-slate-900/95 backdrop-blur border-b border-slate-800 sticky top-0 z-40 lg:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-amber-400">Food Delivery</Link>
          <div className="flex gap-4 items-center">
            {user?.role === 'customer' && (
              <Link href="/cart" className="text-slate-300 hover:text-amber-400 transition-colors relative text-xl">
                🛒
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-3 bg-amber-500 text-slate-950 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}
          </div>
        </div>
      </nav>
    );
  }

  // Gäste: volle Navbar
  return (
    <nav className="bg-slate-900/95 backdrop-blur border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-amber-400">Food Delivery</Link>
        <div className="flex gap-6 items-center">
          <Link href="/restaurants" className="text-slate-300 hover:text-amber-400 transition-colors text-sm font-medium hidden sm:block">{t('navbar.restaurants')}</Link>
          <Link href="/cart" className="text-slate-300 hover:text-amber-400 transition-colors relative text-sm font-medium flex items-center gap-1">
            <span className="text-lg">🛒</span>
            <span className="hidden sm:inline">{t('navbar.cart')}</span>
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-4 bg-amber-500 text-slate-950 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <LanguageSwitcher />
          <div className="flex gap-3">
            <Link href="/login" className="text-sm text-slate-300 hover:text-amber-400 transition-colors font-medium">{t('navbar.login')}</Link>
            <Link href="/register" className="text-sm bg-amber-500 text-slate-950 px-4 py-1.5 rounded-lg font-bold hover:bg-amber-400 transition-colors">{t('navbar.register')}</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
