'use client';

import { ReactNode } from 'react';
import { useAuth } from '@/app/auth/AuthContext';

export default function MainContent({ children }: { children: ReactNode }) {
  const { isLoggedIn, isLoading } = useAuth();

  // Warte bis Auth initialisiert ist, bevor Margin entschieden wird
  const hasMargin = !isLoading && isLoggedIn;

  return (
    <main className={`flex-1 ${hasMargin ? 'lg:ml-64' : ''}`}>{children}</main>
  );
}
