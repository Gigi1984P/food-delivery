import type { Metadata } from 'next';
import './globals.css';
import Navbar from './components/Navbar';
import { CartProvider } from './cart/CartContext';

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
      <body className="antialiased bg-gray-50">
        <CartProvider>
          <Navbar />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
