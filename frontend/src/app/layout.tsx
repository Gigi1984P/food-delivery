import type { Metadata } from 'next';
import './globals.css';
import AppProviders from './AppProviders';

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
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
