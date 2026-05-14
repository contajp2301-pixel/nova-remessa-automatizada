'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useUsersStore } from '@/lib/users-store';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { getUser } = useUsersStore();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Wait for session to load
    if (status === 'loading') return;

    // Not logged in
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    // Check user status in store
    if (session?.user?.email) {
      const user = getUser(session.user.email);
      
      // User not in store yet (InviteProcessor will add them)
      if (!user) {
        // Wait a bit for InviteProcessor to run
        const timer = setTimeout(() => {
          const updatedUser = getUser(session.user.email!);
          if (updatedUser) {
            checkUserStatus(updatedUser);
          } else {
            // Still no user, redirect to pending
            router.push('/pending');
          }
        }, 500);
        return () => clearTimeout(timer);
      }

      checkUserStatus(user);
    }
  }, [status, session, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const checkUserStatus = (user: { status: string; role: string }) => {
    // Check status
    if (user.status === 'pending') {
      if (pathname !== '/pending') {
        router.push('/pending');
      } else {
        setIsAuthorized(true);
        setIsLoading(false);
      }
      return;
    }

    if (user.status === 'rejected') {
      router.push('/login?error=rejected');
      return;
    }

    // Check admin requirement
    if (requireAdmin && user.role !== 'admin') {
      router.push('/');
      return;
    }

    // If on pending page but approved, redirect to home
    if (pathname === '/pending' && user.status === 'approved') {
      router.push('/');
      return;
    }

    setIsAuthorized(true);
    setIsLoading(false);
  };

  if (isLoading || !isAuthorized) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#14b8a6]"></div>
      </div>
    );
  }

  return <>{children}</>;
}
