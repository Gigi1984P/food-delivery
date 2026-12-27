import type { Metadata } from 'next';
import './globals.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { CartProvider } from './cart/CartContext';
import { AuthProvider } from './auth/AuthContext';
import SidebarWrapper from './components/SidebarWrapper';
import MainContent from './components/MainContent';

export const metadata: Metadata = {
  title: 'Food Delivery',
  description: 'SaaS Food Delivery Platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className="antialiased bg-slate-950 min-h-screen flex flex-col">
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
      </body>
    </html>
  );
}
