'use client';

const operadores = [
  { nome: 'Henrique L.', deps: 460, lucro: 902, cor: '#e53e3e' },
  { nome: 'Marcos V.', deps: 380, lucro: 720, cor: '#4299e1' },
  { nome: 'Ana C.', deps: 310, lucro: 540, cor: '#9f7aea' },
  { nome: 'Paulo S.', deps: 290, lucro: 480, cor: '#f6ad55' },
  { nome: 'Bruna F.', deps: 240, lucro: 390, cor: '#68d391' },
];

export function RankingList() {
  return (
    <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-[13.5px] font-bold flex items-center gap-2">
            <span>🏆</span> Ranking de Operadores
          </div>
          <div className="text-[11px] text-[var(--nex-text3)] mt-0.5">
            Por total de depositantes
          </div>
        </div>
        <span className="px-2 py-1 rounded-md bg-[var(--nex-gold)]/10 text-[var(--nex-gold)] text-[11px] font-semibold font-mono">
          OURO
        </span>
      </div>
      
      <div className="divide-y divide-[var(--border)]">
        {operadores.map((op, index) => (
          <div 
            key={op.nome}
            className="flex items-center gap-3 px-5 py-2.5"
          >
            <div className="text-[11px] font-bold font-mono text-[var(--nex-text3)] w-4 text-center">
              {index + 1}
            </div>
            <div 
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{ backgroundColor: op.cor }}
            >
              {op.nome[0]}
            </div>
            <div className="flex-1 text-[12.5px] font-semibold">
              {op.nome}
            </div>
            <div className="text-[11px] text-[var(--nex-text3)] font-mono">
              {op.deps} deps
            </div>
            <div className="text-[12.5px] font-bold font-mono text-[var(--nex-green)]">
              +R${op.lucro}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
