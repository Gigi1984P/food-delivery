'use client';

import { useAuth } from '@/app/auth/AuthContext';
import Sidebar from './Sidebar';
import { useEffect, useState } from 'react';

export default function SidebarWrapper() {
  const { isLoggedIn } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Nie während SSR/Static-Prerender rendern (verhindert Hydration-Mismatch)
  if (!mounted) return null;
  if (!isLoggedIn) return null;

  return <Sidebar />;
}
