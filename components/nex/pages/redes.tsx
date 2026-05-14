'use client';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Star, TrendingUp, ChevronRight } from 'lucide-react';

interface Rede {
  id: string;
  nome: string;
  score: number;
  status: 'ALTA' | 'NORMAL' | 'BAIXA';
  metas: number;
  deps: number;
  remessas: number;
  winRate: number;
  lucroPorRemessa: number;
  lucroPorDep: number;
  lucroTotal: number;
}

const redes: Rede[] = [
  { 
    id: '1', 
    nome: 'VOY', 
    score: 98, 
    status: 'ALTA', 
    metas: 22, 
    deps: 2209, 
    remessas: 427, 
    winRate: 95, 
    lucroPorRemessa: 34.89,
    lucroPorDep: 6.74,
    lucroTotal: 14896.00 
  },
  { 
    id: '2', 
    nome: 'WE', 
    score: 85, 
    status: 'ALTA', 
    metas: 23, 
    deps: 2037, 
    remessas: 286, 
    winRate: 91, 
    lucroPorRemessa: 35.66,
    lucroPorDep: 5.01,
    lucroTotal: 10198.00 
  },
  { 
    id: '3', 
    nome: 'W1', 
    score: 72, 
    status: 'ALTA', 
    metas: 14, 
    deps: 938, 
    remessas: 195, 
    winRate: 86, 
    lucroPorRemessa: 33.98,
    lucroPorDep: 7.07,
    lucroTotal: 6627.00 
  },
  { 
    id: '4', 
    nome: '91', 
    score: 60, 
    status: 'ALTA', 
    metas: 2, 
    deps: 375, 
    remessas: 41, 
    winRate: 100, 
    lucroPorRemessa: 31.66,
    lucroPorDep: 3.46,
    lucroTotal: 1298.00 
  },
  { 
    id: '5', 
    nome: 'ALFA', 
    score: 46, 
    status: 'ALTA', 
    metas: 1, 
    deps: 200, 
    remessas: 10, 
    winRate: 100, 
    lucroPorRemessa: 18.20,
    lucroPorDep: 0.91,
    lucroTotal: 182.00 
  },
];

function ScoreCircle({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 18;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  let color = 'var(--nex-green)';
  if (score < 50) color = 'var(--nex-red)';
  else if (score < 70) color = 'var(--nex-gold)';
  
  return (
    <div className="relative w-14 h-14">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 40 40">
        <circle
          cx="20"
          cy="20"
          r="18"
          stroke="var(--border)"
          strokeWidth="3"
          fill="none"
        />
        <circle
          cx="20"
          cy="20"
          r="18"
          stroke={color}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold" style={{ color }}>{score}</span>
        <span className="text-[8px] text-[var(--nex-text3)] uppercase">SCORE</span>
      </div>
    </div>
  );
}

export function RedesPage() {
  const totalRedes = redes.length;
  const redesLucrativas = redes.filter(r => r.lucroTotal > 0).length;
  const lucroTotal = redes.reduce((sum, r) => sum + r.lucroTotal, 0);
  const scoreMedio = Math.round(redes.reduce((sum, r) => sum + r.score, 0) / redes.length);

  return (
    <div className="p-6 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight italic">Redes</h1>
        <p className="text-sm text-[var(--nex-text3)] mt-1">
          Scoring, eficiencia e recomendacoes por rede
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">TOTAL DE REDES</div>
          <div className="text-3xl font-bold">{totalRedes}</div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">REDES LUCRATIVAS</div>
          <div className="text-3xl font-bold">{redesLucrativas}</div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">LUCRO TOTAL</div>
          <div className="text-3xl font-bold font-mono">
            <span className="text-base text-[var(--nex-text3)]">R$</span> {lucroTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">SCORE MEDIO</div>
          <div className="text-3xl font-bold">{scoreMedio}<span className="text-base text-[var(--nex-text3)]">/100</span></div>
        </div>
      </div>

      {/* Ranking Header */}
      <div className="flex items-center gap-2 mb-4">
        <Star className="w-4 h-4 text-[var(--nex-gold)]" />
        <span className="font-semibold">Ranking por Network Score</span>
        <span className="text-sm text-[var(--nex-text3)]">{redes.length} redes</span>
      </div>

      {/* Redes List */}
      <div className="space-y-3">
        {redes.map((rede, index) => {
          const maxLucro = Math.max(...redes.map(r => r.lucroTotal));
          const progressWidth = (rede.lucroTotal / maxLucro) * 100;
          
          return (
            <div 
              key={rede.id}
              className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5 hover:bg-[var(--nex-bg4)] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-5">
                {/* Score Circle */}
                <ScoreCircle score={rede.score} />
                
                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-[var(--nex-text3)]">#{index + 1}</span>
                    <span className="text-lg font-bold">{rede.nome}</span>
                    <Badge className={cn(
                      "text-[10px] px-2 py-0.5",
                      rede.status === 'ALTA' 
                        ? "bg-[var(--nex-green)]/10 text-[var(--nex-green)] border-[var(--nex-green)]/20" 
                        : "bg-[var(--nex-text3)]/10 text-[var(--nex-text3)]"
                    )}>
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {rede.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-[var(--nex-text3)]">
                    <span><span className="text-[var(--nex-text)]">{rede.metas}</span> metas</span>
                    <span><span className="text-[var(--nex-text)]">{rede.deps}</span> dep.</span>
                    <span><span className="text-[var(--nex-text)]">{rede.remessas}</span> rem.</span>
                    <span>win <span className="text-[var(--nex-green)] font-semibold">{rede.winRate}%</span></span>
                  </div>
                </div>
                
                {/* Stats Badges */}
                <div className="flex flex-col items-end gap-1.5">
                  <Badge className="bg-[var(--nex-blue)]/10 text-[var(--nex-blue)] border border-[var(--nex-blue)]/20 font-mono">
                    R$ {rede.lucroPorRemessa.toFixed(2)}/rem
                  </Badge>
                  <Badge className="bg-[var(--nex-green)]/10 text-[var(--nex-green)] border border-[var(--nex-green)]/20 font-mono">
                    R$ {rede.lucroPorDep.toFixed(2)}/dep
                  </Badge>
                </div>
                
                {/* Mini Chart */}
                <div className="w-20 h-10 flex items-end gap-0.5">
                  {[40, 60, 45, 70, 55, 80, 65].map((h, i) => (
                    <div 
                      key={i}
                      className="flex-1 bg-[var(--nex-green)]/30 rounded-sm"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
                
                {/* Lucro Total */}
                <div className="text-right min-w-[140px]">
                  <div className="text-xl font-bold font-mono text-[var(--nex-green)]">
                    +R$ {rede.lucroTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-[10px] text-[var(--nex-text3)] uppercase">LUCRO TOTAL</div>
                </div>
                
                <ChevronRight className="w-5 h-5 text-[var(--nex-text3)]" />
              </div>
              
              {/* Progress Bar */}
              <div className="mt-4 h-1 bg-[var(--border)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[var(--nex-green)] to-[var(--nex-blue)] rounded-full"
                  style={{ width: `${progressWidth}%` }}
                />
              </div>
              
              <div className="mt-2 text-right">
                <span className="text-[10px] text-[var(--nex-text3)]">
                  Clique para analise completa
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
