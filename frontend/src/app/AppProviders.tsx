'use client';

import { I18nProvider } from '@/lib/i18n';
import { CartProvider } from './cart/CartContext';
import { AuthProvider } from './auth/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SidebarWrapper from './components/SidebarWrapper';
import MainContent from './components/MainContent';

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <AuthProvider>
        <CartProvider>
          <Navbar />
          <div className="flex flex-1">
            <SidebarWrapper />
            <MainContent>{children}</MainContent>
          </div>
          <Footer />
        </CartProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
