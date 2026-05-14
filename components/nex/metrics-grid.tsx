'use client';

import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: string | number;
  sub: string;
  color: 'gold' | 'blue' | 'green' | 'purple' | 'red';
  accentColor: string;
}

function MetricCard({ label, value, sub, color, accentColor }: MetricCardProps) {
  const colorClasses = {
    gold: 'text-[var(--nex-gold)]',
    blue: 'text-[var(--nex-blue)]',
    green: 'text-[var(--nex-green)]',
    purple: 'text-[var(--nex-purple)]',
    red: 'text-[var(--nex-red)]',
  };

  return (
    <div 
      className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 relative overflow-hidden transition-all hover:border-[var(--input)]"
      style={{ '--accent-color': accentColor } as React.CSSProperties}
    >
      <div 
        className="absolute top-0 left-0 right-0 h-0.5 opacity-60"
        style={{ backgroundColor: accentColor }}
      />
      <div className="text-[10.5px] font-medium text-[var(--nex-text3)] uppercase tracking-wider mb-2">
        {label}
      </div>
      <div className={cn("text-[26px] font-bold tracking-tight font-mono", colorClasses[color])}>
        {value}
      </div>
      <div className="text-[11px] text-[var(--nex-text3)] mt-1">
        {sub}
      </div>
    </div>
  );
}

export function MetricsGrid() {
  const { 
    metas, 
    remessaCount, 
    depositantes, 
    totalLucro, 
    telasAbertas 
  } = useStore();

  const metasAtivas = metas.filter(m => m.status === 'Ativa').length;
  const metasTotal = metas.length;
  const metasFechadas = metas.filter(m => m.status === 'Fechada').length;
  const taxaConclusao = metasTotal > 0 ? Math.round((metasFechadas / metasTotal) * 100) : 0;

  return (
    <div className="grid grid-cols-6 gap-3 mb-6">
      <MetricCard
        label="Metas Ativas"
        value={metasAtivas}
        sub={`de ${metasTotal} total`}
        color="gold"
        accentColor="var(--nex-gold)"
      />
      <MetricCard
        label="Total Remessas"
        value={remessaCount}
        sub="registradas hoje"
        color="blue"
        accentColor="var(--nex-blue)"
      />
      <MetricCard
        label="Depositantes"
        value={depositantes}
        sub="todas as metas"
        color="green"
        accentColor="var(--nex-green)"
      />
      <MetricCard
        label="Lucro Líquido"
        value={`R$${totalLucro.toLocaleString('pt-BR')}`}
        sub="acumulado hoje"
        color="green"
        accentColor="var(--nex-purple)"
      />
      <MetricCard
        label="Telas Abertas"
        value={telasAbertas}
        sub="operadores online"
        color="blue"
        accentColor="var(--nex-blue)"
      />
      <MetricCard
        label="Taxa Conclusão"
        value={`${taxaConclusao}%`}
        sub={`${metasFechadas} de ${metasTotal} metas`}
        color="green"
        accentColor="var(--nex-green)"
      />
    </div>
  );
}
