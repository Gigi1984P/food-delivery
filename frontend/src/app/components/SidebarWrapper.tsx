'use client';

import { useAuth } from '@/app/auth/AuthContext';
import Sidebar from './Sidebar';

export default function SidebarWrapper() {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) return null;

  return <Sidebar />;
}
