'use client';

import ProfilePage from '@/components/ProfilePage';
import { AuthProvider } from '@/lib/contexts/AuthContext';
import { ProfileProvider } from '@/lib/contexts/ProfileContext';
import { FollowingProvider } from '@/lib/contexts/FollowingContext';

export default function Profile() {
  return (
    <AuthProvider>
      <ProfileProvider>
        <FollowingProvider>
          <ProfilePage />
        </FollowingProvider>
      </ProfileProvider>
    </AuthProvider>
  );
}
