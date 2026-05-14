'use client';

const slotsData = [
  { nome: 'Chicky Run', provider: 'PG', perf: '+38%', cor: 'var(--nex-green)' },
  { nome: 'Fortune Dragon', provider: 'PG', perf: '+29%', cor: 'var(--nex-green)' },
  { nome: 'Win Win Won', provider: 'PG', perf: '+24%', cor: 'var(--nex-green)' },
  { nome: 'Prosperity Lion', provider: 'PG', perf: '+19%', cor: 'var(--nex-blue)' },
  { nome: 'Gem Saviour', provider: 'PP', perf: '-12%', cor: 'var(--nex-red)' },
  { nome: 'Plushie Frenzy', provider: 'PG', perf: '+8%', cor: 'var(--nex-gold)' },
];

export function SlotsList() {
  return (
    <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-[13.5px] font-bold flex items-center gap-2">
            <span>🎰</span> Slots em Destaque
          </div>
          <div className="text-[11px] text-[var(--nex-text3)] mt-0.5">
            Alta performance hoje
          </div>
        </div>
        <span className="px-2 py-1 rounded-md bg-[var(--nex-green)]/10 text-[var(--nex-green)] text-[11px] font-semibold font-mono">
          48 ativos
        </span>
      </div>
      
      <div className="px-5 py-2 divide-y divide-[var(--border)]">
        {slotsData.map((slot) => (
          <div 
            key={slot.nome}
            className="flex items-center justify-between py-2"
          >
            <div>
              <div className="text-[12.5px] font-medium">{slot.nome}</div>
              <div className="text-[10.5px] text-[var(--nex-text3)] mt-0.5">
                {slot.provider} · Alta performance
              </div>
            </div>
            <div 
              className="text-[11.5px] font-bold font-mono"
              style={{ color: slot.cor }}
            >
              {slot.perf}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
