'use client';

import { Progress } from '@/components/ui/progress';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ranks = [
  { nome: 'Ferro', icon: '🛡️', min: 0, cor: '#6b7280' },
  { nome: 'Bronze', icon: '🥉', min: 50, cor: '#cd7f32' },
  { nome: 'Prata', icon: '🥈', min: 100, cor: '#c0c0c0' },
  { nome: 'Ouro', icon: '🥇', min: 300, cor: '#ffd700' },
  { nome: 'Platina', icon: '💎', min: 500, cor: '#e5e4e2' },
  { nome: 'Esmeralda', icon: '💚', min: 750, cor: '#50c878' },
  { nome: 'Safira', icon: '💙', min: 1100, cor: '#0f52ba' },
  { nome: 'Rubi', icon: '❤️', min: 1500, cor: '#e0115f' },
  { nome: 'Diamante', icon: '💠', min: 2000, cor: '#b9f2ff' },
  { nome: 'Mestre', icon: '⚔️', min: 2500, cor: '#9f7aea' },
  { nome: 'Elite', icon: '👑', min: 3000, cor: '#fbbf24' },
  { nome: 'Lendário', icon: '🌟', min: 4000, cor: '#f59e0b' },
  { nome: 'Imortal', icon: '⚡', min: 5000, cor: '#ef4444' },
  { nome: 'Supremo', icon: '🔥', min: 7500, cor: '#dc2626' },
  { nome: 'Apex', icon: '🏆', min: 10000, cor: '#fbbf24' },
];

const currentRank = 3; // Ouro
const currentDeps = 460;
const nextRankMin = 500; // Platina

export function PerformancePage() {
  const progress = ((currentDeps - ranks[currentRank].min) / (nextRankMin - ranks[currentRank].min)) * 100;
  const remaining = nextRankMin - currentDeps;

  return (
    <div className="p-6 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Performance</h1>
          <p className="text-sm text-[var(--nex-text3)] mt-1">
            Acompanhe sua evolucao e conquistas
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="bg-transparent text-[var(--nex-text2)] border-[var(--input)] hover:bg-[var(--nex-bg3)] hover:text-[var(--nex-text)]"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Atualizar
        </Button>
      </div>

      {/* Current Rank Card */}
      <div className="bg-gradient-to-br from-[var(--nex-bg3)] to-[var(--nex-bg4)] border border-[var(--nex-gold)]/30 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-1.5 mb-4">
          <span className="text-xs text-[var(--nex-text3)] uppercase tracking-wider">RANK ATUAL</span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--nex-gold)]/20 text-[var(--nex-gold)]">
            T4 · 4/15
          </span>
        </div>
        
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-xl bg-[var(--nex-gold)]/20 border border-[var(--nex-gold)]/40 flex items-center justify-center text-3xl">
            🥇
          </div>
          <div>
            <h2 className="text-4xl font-bold text-[var(--nex-gold)]">Ouro</h2>
            <p className="text-[var(--nex-text2)] text-sm mt-1">
              <span className="text-[var(--nex-gold)] font-bold">{currentDeps}</span> depositantes processados
            </p>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[var(--nex-text2)]">
              Próximo: <span className="text-[var(--nex-text)] font-semibold">Platina</span>
            </span>
            <span className="text-xs text-[var(--nex-text3)]">faltam <span className="text-[var(--nex-gold)] font-bold">{remaining}</span></span>
          </div>
          <Progress value={progress} className="h-2 bg-[var(--border)]" />
          <div className="flex items-center justify-between mt-2 text-xs text-[var(--nex-text3)]">
            <span>{ranks[currentRank].min}</span>
            <span className="text-[var(--nex-text)]">{progress.toFixed(1)}%</span>
            <span>{nextRankMin}</span>
          </div>
        </div>

        {/* Next Ranks Preview */}
        <div className="mt-6">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-3">PRÓXIMOS NÍVEIS</div>
          <div className="grid grid-cols-3 gap-3">
            {[ranks[4], ranks[5], ranks[6]].map((rank) => (
              <div 
                key={rank.nome}
                className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3 flex items-center gap-2"
                style={{ borderColor: `${rank.cor}33` }}
              >
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                  style={{ backgroundColor: `${rank.cor}20` }}
                >
                  {rank.icon}
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: rank.cor }}>
                    {rank.nome}
                  </div>
                  <div className="text-[10px] text-[var(--nex-text3)]">{rank.min}+</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sistema de Ranks */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold">Sistema de Ranks</h3>
            <p className="text-xs text-[var(--nex-text3)] mt-1">15 NÍVEIS · ELOS · MMR COMPETITIVO</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-[var(--nex-gold)]/10 border border-[var(--nex-gold)]/30 rounded-lg">
            <span className="text-xs text-[var(--nex-text3)]">SEU RANK ATUAL</span>
            <span className="text-[var(--nex-gold)] font-bold">Ouro</span>
            <span className="px-1.5 py-0.5 bg-[var(--nex-gold)] text-black text-[9px] font-bold rounded">VOCÊ</span>
          </div>
        </div>

        {/* Ranks Visual */}
        <div className="relative">
          <div className="flex items-end justify-between gap-2 h-[200px] pb-8">
            {ranks.map((rank, index) => {
              const isCurrentRank = index === currentRank;
              const height = 40 + (index * 10);
              
              return (
                <div key={rank.nome} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full rounded-t-lg transition-all relative"
                    style={{ 
                      height: `${height}px`,
                      background: isCurrentRank 
                        ? `linear-gradient(to top, ${rank.cor}40, ${rank.cor}80)` 
                        : `linear-gradient(to top, ${rank.cor}20, ${rank.cor}40)`,
                      border: isCurrentRank ? `2px solid ${rank.cor}` : `1px solid ${rank.cor}33`
                    }}
                  >
                    {isCurrentRank && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-[var(--nex-gold)] text-black text-[8px] font-bold rounded whitespace-nowrap">
                        VOCÊ
                      </div>
                    )}
                    <div 
                      className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[8px] font-bold uppercase whitespace-nowrap"
                      style={{ color: rank.cor }}
                    >
                      {rank.nome}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
