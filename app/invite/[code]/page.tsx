'use client';

import { use, useEffect, useState } from 'react';
import { signIn } from 'next-auth/react';
import { Gift, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';

interface InviteData {
  code: string;
  role: string;
  expires_at: string;
}

export default function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const [invite, setInvite] = useState<InviteData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInvalid, setIsInvalid] = useState(false);

  useEffect(() => {
    const validateInvite = async () => {
      try {
        const res = await fetch(`/api/invites/${code}`);
        const data = await res.json();
        
        if (data.valid && data.invite) {
          setInvite(data.invite);
        } else {
          setIsInvalid(true);
        }
      } catch (error) {
        console.error('Erro ao validar convite:', error);
        setIsInvalid(true);
      } finally {
        setIsLoading(false);
      }
    };

    validateInvite();
  }, [code]);

  const handleAcceptInvite = () => {
    // Store invite code in localStorage to use after OAuth callback
    localStorage.setItem('pendingInviteCode', code);
    signIn('google', { 
      callbackUrl: '/',
      redirect: true,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-[#14b8a6] animate-spin mx-auto mb-4" />
          <p className="text-[#8b949e]">Verificando convite...</p>
        </div>
      </div>
    );
  }

  if (isInvalid) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-10 h-10 text-red-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Convite Invalido
          </h1>
          <p className="text-[#8b949e] mb-8">
            Este convite nao existe, ja foi usado ou expirou. Solicite um novo convite ao administrador.
          </p>
          <a
            href="/login"
            className="inline-flex items-center justify-center gap-2 py-3 px-6 bg-[#21262d] hover:bg-[#30363d] text-white font-medium rounded-lg transition-colors"
          >
            Ir para Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        {/* Icon */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-[#14b8a6]/10 rounded-full flex items-center justify-center mx-auto">
            <Gift className="w-10 h-10 text-[#14b8a6]" />
          </div>
        </div>

        {/* Content */}
        <h1 className="text-2xl font-bold text-white mb-2">
          Voce foi convidado!
        </h1>
        <p className="text-[#8b949e] mb-8">
          Alguem convidou voce para fazer parte do Nova Remessa. Clique no botao abaixo para criar sua conta e comecar a usar.
        </p>

        {/* Invite Info */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-[#8b949e]">Codigo do convite</span>
            <span className="text-lg font-mono font-bold text-[#14b8a6]">{code}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#8b949e]">Cargo</span>
            <span className="text-sm font-medium text-white capitalize">{invite?.role || 'Operador'}</span>
          </div>
        </div>

        {/* Accept Button */}
        <button
          onClick={handleAcceptInvite}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#14b8a6] hover:bg-[#0d9488] text-white font-medium rounded-lg transition-colors"
        >
          Aceitar convite
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Footer */}
        <p className="text-[#8b949e] text-xs mt-8">
          Este convite expira em {invite?.expires_at ? new Date(invite.expires_at).toLocaleDateString('pt-BR') : '7 dias'}.
        </p>
      </div>
    </div>
  );
}
