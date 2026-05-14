'use client';

import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Clock, LogOut, Mail, RefreshCw } from 'lucide-react';
import { useUsersStore } from '@/lib/users-store';
import { useState } from 'react';

export default function PendingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { getUser } = useUsersStore();
  const [isChecking, setIsChecking] = useState(false);

  const handleCheckStatus = () => {
    setIsChecking(true);
    
    if (session?.user?.email) {
      const user = getUser(session.user.email);
      
      if (user?.status === 'approved') {
        router.push('/');
        return;
      }
    }
    
    setTimeout(() => setIsChecking(false), 1000);
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        {/* Icon */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-[#f97316]/10 rounded-full flex items-center justify-center mx-auto">
            <Clock className="w-10 h-10 text-[#f97316]" />
          </div>
        </div>

        {/* Content */}
        <h1 className="text-2xl font-bold text-white mb-2">
          Aguardando Aprovacao
        </h1>
        <p className="text-[#8b949e] mb-8">
          Sua conta foi criada com sucesso! Um administrador precisa aprovar seu acesso antes que voce possa usar o sistema.
        </p>

        {/* Info Card */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 bg-[#30363d] rounded-lg flex items-center justify-center flex-shrink-0">
              <Mail className="w-5 h-5 text-[#8b949e]" />
            </div>
            <div>
              <p className="text-sm text-white font-medium">Notificacao por email</p>
              <p className="text-xs text-[#8b949e]">
                Voce recebera um email quando sua conta for aprovada.
              </p>
            </div>
          </div>
        </div>

        {/* Check Status Button */}
        <button
          onClick={handleCheckStatus}
          disabled={isChecking}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#14b8a6] hover:bg-[#0d9488] disabled:opacity-50 text-white font-medium rounded-lg transition-colors mb-3"
        >
          <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
          {isChecking ? 'Verificando...' : 'Verificar Status'}
        </button>

        {/* Logout Button */}
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#21262d] hover:bg-[#30363d] text-[#8b949e] hover:text-white rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sair e usar outra conta
        </button>

        {/* Footer */}
        <p className="text-[#8b949e] text-xs mt-8">
          Se voce recebeu um link de convite, use-o para acessar diretamente.
        </p>
      </div>
    </div>
  );
}
