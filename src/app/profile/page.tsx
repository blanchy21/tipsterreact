'use client';

import ProfilePage from '@/components/ProfilePage';
import { HiveAuthProvider } from '@/lib/contexts/HiveAuthContext';

export default function Profile() {
  return (
    <HiveAuthProvider>
      <ProfilePage />
    </HiveAuthProvider>
  );
}
