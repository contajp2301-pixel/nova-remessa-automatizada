'use client';

import { useStore } from '@/lib/store';
import { casaColors } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle } from 'lucide-react';

export function MetasList() {
  const { metas, closeMeta } = useStore();
  
  const metasAtivas = metas.filter(m => m.status === 'Ativa').length;
  const metasFechadas = metas.filter(m => m.status === 'Fechada').length;

  return (
    <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-[13.5px] font-bold flex items-center gap-2">
            <span>🎯</span> Suas Metas
          </div>
          <div className="text-[11px] text-[var(--nex-text3)] mt-0.5">
            Progresso das operacoes
          </div>
        </div>
        <div className="flex gap-1.5">
          <span className="px-2 py-1 rounded-md bg-[var(--nex-blue)]/10 text-[var(--nex-blue)] text-[11px] font-semibold font-mono">
            Todas {metas.length}
          </span>
          <span className="px-2 py-1 rounded-md bg-[var(--nex-red)]/10 text-[var(--nex-red)] text-[11px] font-semibold font-mono">
            Ativas {metasAtivas}
          </span>
          <span className="px-2 py-1 rounded-md bg-white/5 text-[var(--nex-text2)] text-[11px] font-semibold font-mono">
            Fechadas {metasFechadas}
          </span>
        </div>
      </div>
      
      <div className="divide-y divide-[var(--border)] max-h-[400px] overflow-y-auto">
        {metas.map((meta) => {
          const casaColor = casaColors[meta.casa] || 'var(--nex-blue)';
          
          return (
            <div 
              key={meta.id}
              className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors group"
            >
              <div 
                className="w-10 h-7 rounded-md flex items-center justify-center text-[9.5px] font-bold tracking-wide shrink-0"
                style={{ 
                  backgroundColor: `${casaColor}22`,
                  color: casaColor,
                  border: `1px solid ${casaColor}44`
                }}
              >
                {meta.casa}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-semibold">{meta.titulo}</span>
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                    meta.status === 'Ativa' 
                      ? 'bg-[var(--nex-green)]/10 text-[var(--nex-green)]' 
                      : 'bg-white/5 text-[var(--nex-text3)]'
                  }`}>
                    {meta.status}
                  </span>
                </div>
                <div className="text-[10px] text-[var(--nex-text3)] mt-0.5 font-mono">
                  {meta.contas} contas · {meta.remessas} remessas · {meta.metaChavesPix} PIX
                </div>
                <Progress 
                  value={meta.progress} 
                  className="h-[3px] mt-1.5 bg-[var(--border)]"
                />
                
                {/* Media Stats */}
                <div className="flex gap-2 mt-2">
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-[var(--nex-text2)] font-mono">
                    R${meta.mediaPorConta.toFixed(2)}/conta
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-[var(--nex-text2)] font-mono">
                    R${meta.mediaPorRemessa.toFixed(2)}/remessa
                  </span>
                </div>
              </div>
              
              <div className="text-right">
                <div 
                  className="text-[13px] font-bold font-mono"
                  style={{ color: meta.lucro >= 0 ? 'var(--nex-green)' : 'var(--nex-red)' }}
                >
                  {meta.lucro >= 0 ? '+' : ''}R${meta.lucro.toFixed(2)}
                </div>
                <div className="text-[10px] text-[var(--nex-text3)] mt-0.5 font-mono">
                  D:R${meta.dep} · S:R${meta.saq} · B:R${meta.bau}
                </div>
                
                {/* Action button for active metas */}
                {meta.status === 'Ativa' && (
                  <button
                    onClick={() => closeMeta(meta.id)}
                    className="mt-2 flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--nex-red)]/10 text-[var(--nex-red)] text-[10px] font-semibold hover:bg-[var(--nex-red)]/20 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <XCircle className="w-3 h-3" />
                    Encerrar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
