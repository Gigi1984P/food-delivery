'use client';

import { useAuth } from '@/app/auth/AuthContext';
import Sidebar from './Sidebar';

export default function SidebarWrapper() {
  const { isLoggedIn, isLoading } = useAuth();

  // Warte bis Auth initialisiert ist
  if (isLoading) return null;
  if (!isLoggedIn) return null;

  return <Sidebar />;
}
