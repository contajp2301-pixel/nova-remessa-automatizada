'use client';

import { useStore } from '@/lib/store';
import { casaColors } from '@/lib/types';

export function TelasAbertas() {
  const { telas, telasAbertas } = useStore();

  return (
    <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-[13.5px] font-bold flex items-center gap-2">
            <span>🖥️</span> Telas Abertas
          </div>
          <div className="text-[11px] text-[var(--nex-text3)] mt-0.5">
            Operadores ativos por casa
          </div>
        </div>
        <span className="px-2 py-1 rounded-md bg-[var(--nex-blue)]/10 text-[var(--nex-blue)] text-[11px] font-semibold font-mono">
          {telasAbertas} online
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 p-4">
        {telas.map((tela) => {
          const color = casaColors[tela.nome] || 'var(--nex-blue)';
          
          return (
            <div 
              key={tela.nome}
              className="bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg p-3 cursor-pointer hover:border-[var(--input)] transition-colors"
            >
              <div className="text-[11.5px] font-semibold truncate">
                {tela.nome}
              </div>
              <div 
                className="text-xl font-bold font-mono"
                style={{ color }}
              >
                {tela.count}
              </div>
              <div className="text-[10px] text-[var(--nex-text3)] mt-0.5">
                {tela.status === 'Alta' ? '🟢' : '🟡'} {tela.status}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
