'use client';

import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export function InviteProcessor() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const processedRef = useRef(false);

  useEffect(() => {
    // Evitar processamento duplicado
    if (processedRef.current || status !== 'authenticated' || !session?.user?.email) {
      return;
    }

    const processUser = async () => {
      processedRef.current = true;

      try {
        // Verificar se usuario ja existe
        const meResponse = await fetch('/api/users/me');
        const meData = await meResponse.json();

        if (meData.user) {
          // Usuario ja existe - verificar status
          if (meData.user.status === 'pending') {
            router.push('/pending');
          } else if (meData.user.status === 'rejected') {
            router.push('/login?error=rejected');
          }
          // Limpar convite do localStorage se existir
          localStorage.removeItem('pendingInviteCode');
          return;
        }

        // Usuario nao existe - verificar se tem convite
        const inviteCode = localStorage.getItem('pendingInviteCode');
        
        // Criar usuario
        const createResponse = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: session.user.email,
            name: session.user.name,
            image: session.user.image,
            inviteCode: inviteCode || undefined,
          }),
        });

        const createData = await createResponse.json();

        // Limpar convite do localStorage
        if (inviteCode) {
          localStorage.removeItem('pendingInviteCode');
        }

        // Redirecionar baseado no status
        if (createData.user?.status === 'pending') {
          router.push('/pending');
        } else if (createData.user?.status === 'approved') {
          router.refresh();
        }
      } catch (error) {
        console.error('Erro ao processar usuario:', error);
      }
    };

    processUser();
  }, [session, status, router]);

  return null;
}
