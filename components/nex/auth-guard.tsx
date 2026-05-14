'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

interface UserData {
  status: string;
  role: string;
}

export function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkUserStatus = useCallback((user: UserData) => {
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
  }, [pathname, requireAdmin, router]);

  useEffect(() => {
    // Wait for session to load
    if (status === 'loading') return;

    // Not logged in
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    // Check user status via API
    if (session?.user?.email) {
      const fetchUser = async () => {
        try {
          const response = await fetch('/api/users/me');
          const data = await response.json();
          
          if (data.user) {
            checkUserStatus(data.user);
          } else {
            // User not created yet - wait for InviteProcessor
            setTimeout(async () => {
              const retryResponse = await fetch('/api/users/me');
              const retryData = await retryResponse.json();
              
              if (retryData.user) {
                checkUserStatus(retryData.user);
              } else {
                // Still no user, redirect to pending
                router.push('/pending');
              }
            }, 1000);
          }
        } catch (error) {
          console.error('Erro ao verificar usuario:', error);
          setIsLoading(false);
        }
      };

      fetchUser();
    }
  }, [status, session, pathname, router, checkUserStatus]);

  if (isLoading || !isAuthorized) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#14b8a6]"></div>
      </div>
    );
  }

  return <>{children}</>;
}
