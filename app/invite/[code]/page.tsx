'use client';

import { useParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Gift, ArrowRight } from 'lucide-react';
import { use } from 'react';

export default function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);

  const handleAcceptInvite = () => {
    // Store invite code in localStorage to use after OAuth callback
    localStorage.setItem('pendingInviteCode', code);
    signIn('google', { 
      callbackUrl: '/',
      redirect: true,
    });
  };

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
          Alguem convidou voce para fazer parte do CPA Controll. Clique no botao abaixo para criar sua conta e comecar a usar.
        </p>

        {/* Invite Code */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 mb-6">
          <p className="text-xs text-[#8b949e] mb-1">Codigo do convite</p>
          <p className="text-lg font-mono font-bold text-[#14b8a6]">{code}</p>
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
          Este convite expira em 7 dias apos a criacao.
        </p>
      </div>
    </div>
  );
}
