'use client';

import { useStore } from '@/lib/store';
import { casaColors } from '@/lib/types';
import { cn } from '@/lib/utils';

export function RemessasTable() {
  const { remessas, remessaCount } = useStore();

  return (
    <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-[13.5px] font-bold flex items-center gap-2">
            <span>⚡</span> Remessas Recentes
          </div>
          <div className="text-[11px] text-[var(--nex-text3)] mt-0.5">
            Últimas rodadas registradas
          </div>
        </div>
        <span className="px-2 py-1 rounded-md bg-[var(--nex-blue)]/10 text-[var(--nex-blue)] text-[11px] font-semibold font-mono">
          {remessaCount} rodadas
        </span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="text-[10.5px] font-semibold text-[var(--nex-text3)] uppercase tracking-wider px-5 py-2.5 text-left">#</th>
              <th className="text-[10.5px] font-semibold text-[var(--nex-text3)] uppercase tracking-wider px-5 py-2.5 text-left">Casa</th>
              <th className="text-[10.5px] font-semibold text-[var(--nex-text3)] uppercase tracking-wider px-5 py-2.5 text-left">Dep</th>
              <th className="text-[10.5px] font-semibold text-[var(--nex-text3)] uppercase tracking-wider px-5 py-2.5 text-left">Saque</th>
              <th className="text-[10.5px] font-semibold text-[var(--nex-text3)] uppercase tracking-wider px-5 py-2.5 text-left">Baú</th>
              <th className="text-[10.5px] font-semibold text-[var(--nex-text3)] uppercase tracking-wider px-5 py-2.5 text-left">Resultado</th>
              <th className="text-[10.5px] font-semibold text-[var(--nex-text3)] uppercase tracking-wider px-5 py-2.5 text-left">Hora</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {remessas.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-[var(--nex-text3)] text-sm">
                  Nenhuma remessa registrada...
                </td>
              </tr>
            ) : (
              remessas.slice(0, 10).map((remessa) => {
                const casaColor = casaColors[remessa.casa] || 'var(--nex-blue)';
                
                return (
                  <tr 
                    key={remessa.num}
                    className="hover:bg-white/[0.015] transition-colors"
                  >
                    <td className="text-[12.5px] px-5 py-2.5 font-mono text-[var(--nex-text3)]">
                      #{remessa.num}
                    </td>
                    <td className="text-[12.5px] px-5 py-2.5">
                      <span 
                        className="font-bold text-[11.5px]"
                        style={{ color: casaColor }}
                      >
                        {remessa.casa}
                      </span>
                    </td>
                    <td className="text-[12px] px-5 py-2.5 font-mono text-[var(--nex-blue)]">
                      R${remessa.dep}
                    </td>
                    <td className="text-[12px] px-5 py-2.5 font-mono text-[var(--nex-green)]">
                      R${remessa.saq}
                    </td>
                    <td className="text-[12px] px-5 py-2.5 font-mono text-[var(--nex-gold)]">
                      R${remessa.bau}
                    </td>
                    <td className={cn(
                      "text-[12px] px-5 py-2.5 font-mono font-bold",
                      remessa.lucro >= 0 ? "text-[var(--nex-green)]" : "text-[var(--nex-red)]"
                    )}>
                      {remessa.lucro >= 0 ? '+' : ''}R${remessa.lucro}
                    </td>
                    <td className="text-[12px] px-5 py-2.5 font-mono text-[var(--nex-text3)]">
                      {remessa.time}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
