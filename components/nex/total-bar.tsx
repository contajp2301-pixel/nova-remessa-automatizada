'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';

function formatBRL(value: number) {
  return 'R$ ' + value.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function TotalBar() {
  const { totalDep, totalSaq, totalBau, totalLucro, totalPrej, remessaCount } = useStore();
  const [time, setTime] = useState('--:--:--');

  useEffect(() => {
    const updateTime = () => {
      setTime(new Date().toLocaleTimeString('pt-BR'));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[var(--nex-bg2)] border-t border-[var(--border)] px-7 py-3 flex items-center gap-7 font-mono text-xs shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-[var(--nex-text3)]">TOTAL DEP:</span>
        <span className="font-semibold text-[var(--nex-blue)]">{formatBRL(totalDep)}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <span className="text-[var(--nex-text3)]">TOTAL SAQ:</span>
        <span className="font-semibold text-[var(--nex-green)]">{formatBRL(totalSaq)}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <span className="text-[var(--nex-text3)]">BAÚ:</span>
        <span className="font-semibold text-[var(--nex-gold)]">{formatBRL(totalBau)}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <span className="text-[var(--nex-text3)]">LUCRO:</span>
        <span className="font-semibold text-[var(--nex-green)]">{formatBRL(totalLucro)}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <span className="text-[var(--nex-text3)]">PREJUÍZO:</span>
        <span className="font-semibold text-[var(--nex-red)]">{formatBRL(totalPrej)}</span>
      </div>
      
      <div className="flex items-center gap-2 ml-auto">
        <span className="text-[var(--nex-text3)]">REMESSA:</span>
        <span className="font-semibold text-[var(--nex-text)]">#{remessaCount}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <span className="text-[var(--nex-text3)]">HORA:</span>
        <span className="font-semibold text-[var(--nex-text)]">{time}</span>
      </div>
    </div>
  );
}
