'use client';

import { ReactNode } from 'react';
import { useAuth } from '@/app/auth/AuthContext';

export default function MainContent({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth();

  return (
    <main className={`flex-1 ${isLoggedIn ? 'lg:ml-64' : ''}`}>{children}</main>
  );
}
