'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useAuth } from '@/app/auth/AuthContext';

export default function MainContent({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Während SSR nie Margin setzen – erst nach Hydratation entscheiden
  const hasMargin = mounted && isLoggedIn;

  return (
    <main className={`flex-1 ${hasMargin ? 'lg:ml-64' : ''}`}>{children}</main>
  );
}
