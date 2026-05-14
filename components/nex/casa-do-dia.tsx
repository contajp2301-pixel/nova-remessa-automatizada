'use client';

import { useStore } from '@/lib/store';

export function CasaDoDia() {
  const { casaDoDia, totalDep, totalSaq, totalBau, totalLucro } = useStore();

  return (
    <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-[13.5px] font-bold flex items-center gap-2">
            <span>🏠</span> Casa do Dia
          </div>
          <div className="text-[11px] text-[var(--nex-text3)] mt-0.5">
            atualizado agora
          </div>
        </div>
        <span className="px-2 py-1 rounded-md bg-[var(--nex-gold)]/10 text-[var(--nex-gold)] text-[11px] font-semibold font-mono">
          TOP
        </span>
      </div>
      
      <div className="p-5">
        <div className="text-[28px] font-extrabold tracking-tight text-[var(--nex-gold)] mb-1">
          {casaDoDia}
        </div>
        <div className="text-xs text-[var(--nex-text2)] mb-4">
          Plataforma com maior volume hoje
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[var(--nex-bg4)] rounded-lg p-2.5">
            <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wide mb-1">
              Depósito
            </div>
            <div className="text-[15px] font-bold font-mono text-[var(--nex-blue)]">
              R${totalDep.toLocaleString('pt-BR')}
            </div>
          </div>
          
          <div className="bg-[var(--nex-bg4)] rounded-lg p-2.5">
            <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wide mb-1">
              Saque
            </div>
            <div className="text-[15px] font-bold font-mono text-[var(--nex-green)]">
              R${totalSaq.toLocaleString('pt-BR')}
            </div>
          </div>
          
          <div className="bg-[var(--nex-bg4)] rounded-lg p-2.5">
            <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wide mb-1">
              Baú
            </div>
            <div className="text-[15px] font-bold font-mono text-[var(--nex-gold)]">
              R${totalBau.toLocaleString('pt-BR')}
            </div>
          </div>
          
          <div className="bg-[var(--nex-bg4)] rounded-lg p-2.5">
            <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wide mb-1">
              Lucro
            </div>
            <div className="text-[15px] font-bold font-mono text-[var(--nex-green)]">
              +R${totalLucro.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
