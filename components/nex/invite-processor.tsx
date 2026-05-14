'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useUsersStore } from '@/lib/users-store';

export function InviteProcessor() {
  const { data: session, status } = useSession();
  const { getUser, addUser, getInvite, useInvite } = useUsersStore();

  useEffect(() => {
    if (status !== 'authenticated' || !session?.user?.email) return;

    const pendingInviteCode = localStorage.getItem('pendingInviteCode');
    const existingUser = getUser(session.user.email);

    // If user already exists, just clear the pending invite
    if (existingUser) {
      if (pendingInviteCode) {
        localStorage.removeItem('pendingInviteCode');
      }
      return;
    }

    // New user - check if they have a valid invite
    if (pendingInviteCode) {
      const invite = getInvite(pendingInviteCode);
      
      if (invite) {
        // Use the invite and create user with the invite's role
        const used = useInvite(pendingInviteCode, session.user.email);
        
        if (used) {
          addUser({
            email: session.user.email,
            name: session.user.name || '',
            image: session.user.image || '',
            role: invite.role,
            status: 'approved', // Auto-approve users with valid invites
            inviteCode: pendingInviteCode,
          });
          
          console.log('[v0] User created with invite:', {
            email: session.user.email,
            role: invite.role,
            status: 'approved'
          });
        }
      }
      
      localStorage.removeItem('pendingInviteCode');
    } else {
      // No invite - create user as pending operador
      addUser({
        email: session.user.email,
        name: session.user.name || '',
        image: session.user.image || '',
        role: 'operador',
        status: 'pending',
      });
      
      console.log('[v0] User created without invite:', {
        email: session.user.email,
        role: 'operador',
        status: 'pending'
      });
    }
  }, [status, session, getUser, addUser, getInvite, useInvite]);

  return null;
}
