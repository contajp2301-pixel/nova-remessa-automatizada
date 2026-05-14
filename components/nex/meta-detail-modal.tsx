'use client';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { 
  X, 
  Edit2, 
  Trash2,
  ChevronUp,
  ChevronDown,
  DollarSign
} from 'lucide-react';

interface Remessa {
  id: string;
  nome: string;
  status: 'LUCRO' | 'PREJUIZO';
  deposito: number;
  saque: number;
  resultado: number;
}

interface MetaDetail {
  id: string;
  titulo: string;
  status: 'Ativa' | 'Fechada';
  rede: string;
  plataforma: string;
  operador: string;
  contas: number;
  remessas: number;
  depositoTotal: number;
  saqueTotal: number;
  lucro: number;
  prejuizo: number;
  acerto: number;
  liquido: number;
  bau: number;
  custoFixo: number;
  timeline: { descricao: string; data: string; valor: number }[];
  remessasList: Remessa[];
}

interface MetaDetailModalProps {
  meta: MetaDetail | null;
  onClose: () => void;
}

export function MetaDetailModal({ meta, onClose }: MetaDetailModalProps) {
  if (!meta) return null;

  const mockMeta: MetaDetail = {
    id: '1',
    titulo: 'FLORIST+KNOCKER',
    status: 'Ativa',
    rede: 'VOY',
    plataforma: 'FLORIST',
    operador: 'LUCAS',
    contas: 80,
    remessas: 11,
    depositoTotal: 4010.00,
    saqueTotal: 3491.00,
    lucro: 629.00,
    prejuizo: 438.00,
    acerto: 45,
    liquido: 191.00,
    bau: 0,
    custoFixo: 0,
    timeline: [
      { descricao: 'Remessa registrada', data: 'LUCAS · 13/05/2026, 01:25:10', valor: -214.00 },
      { descricao: 'Remessa registrada', data: 'LUCAS · 13/05/2026, 01:13:02', valor: -33.00 },
      { descricao: 'Remessa registrada', data: 'LUCAS · 13/05/2026, 00:52:30', valor: 162.00 },
      { descricao: 'Remessa registrada', data: 'LUCAS · 13/05/2026, 00:29:47', valor: 29.00 },
      { descricao: 'Remessa registrada', data: 'LUCAS · 13/05/2026, 00:04:25', valor: -39.00 },
      { descricao: 'Remessa registrada', data: 'LUCAS · 12/05/2026, 23:47:49', valor: -139.00 },
      { descricao: 'Remessa registrada', data: 'LUCAS · 12/05/2026, 23:28:43', valor: 20.00 },
      { descricao: 'Remessa registrada', data: '', valor: -3.00 },
    ],
    remessasList: [
      { id: '1', nome: 'DISCONNECT 4/8', status: 'PREJUIZO', deposito: 400.00, saque: 156.00, resultado: -214.00 },
      { id: '2', nome: 'Remessa 10', status: 'PREJUIZO', deposito: 400.00, saque: 297.00, resultado: -33.00 },
      { id: '3', nome: 'Remessa 9', status: 'LUCRO', deposito: 400.00, saque: 482.00, resultado: 162.00 },
      { id: '4', nome: 'Remessa 8', status: 'LUCRO', deposito: 400.00, saque: 349.00, resultado: 29.00 },
      { id: '5', nome: 'Remessa 7', status: 'PREJUIZO', deposito: 400.00, saque: 281.00, resultado: -39.00 },
      { id: '6', nome: 'Remessa 6', status: 'PREJUIZO', deposito: 400.00, saque: 201.00, resultado: -139.00 },
    ]
  };

  const data = meta || mockMeta;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--nex-bg2)] border border-[var(--border)] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold">{data.titulo}</h2>
            <Badge className={cn(
              "text-[10px] px-2 py-0.5",
              data.status === 'Ativa'
                ? "bg-[var(--nex-green)]/10 text-[var(--nex-green)] border-[var(--nex-green)]/20"
                : "bg-[var(--nex-text3)]/10 text-[var(--nex-text3)]"
            )}>
              {data.status}
            </Badge>
            {data.status === 'Ativa' && (
              <span className="w-2 h-2 rounded-full bg-[var(--nex-green)] animate-pulse" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-[var(--nex-red)]">
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Info Cards */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">REDE</div>
              <div className="text-lg font-bold text-[var(--nex-red)]">{data.rede}</div>
            </div>
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">PLATAFORMA</div>
              <div className="text-lg font-bold">{data.plataforma}</div>
            </div>
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">OPERADOR</div>
              <div className="text-lg font-bold">{data.operador}</div>
            </div>
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">CONTAS</div>
              <div className="text-lg font-bold">{data.contas}</div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-5 gap-3">
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">REMESSAS</div>
              <div className="text-xl font-bold">{data.remessas}</div>
            </div>
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">DEPOSITO TOTAL</div>
              <div className="text-xl font-bold font-mono">R$ {data.depositoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">SAQUE TOTAL</div>
              <div className="text-xl font-bold font-mono">R$ {data.saqueTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">LUCRO</div>
              <div className="text-xl font-bold font-mono text-[var(--nex-green)]">R$ {data.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">PREJUIZO</div>
              <div className="text-xl font-bold font-mono text-[var(--nex-red)]">R$ {data.prejuizo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>
          </div>

          {/* Acerto + Liquido */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">ACERTO</div>
              <div className="text-2xl font-bold">{data.acerto}%</div>
            </div>
            <div className="bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg p-4">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">LIQUIDO</div>
              <div className={cn(
                "text-2xl font-bold font-mono",
                data.liquido >= 0 ? "text-[var(--nex-green)]" : "text-[var(--nex-red)]"
              )}>
                {data.liquido >= 0 ? '+' : ''}R$ {data.liquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {/* Remessas + Timeline */}
          <div className="grid grid-cols-2 gap-4">
            {/* Remessas */}
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold">Remessas ({data.remessas})</span>
                <span className="w-2 h-2 rounded-full bg-[var(--nex-green)]" />
              </div>
              <div className="space-y-2 max-h-[250px] overflow-y-auto">
                {data.remessasList.map((remessa) => (
                  <div 
                    key={remessa.id}
                    className="flex items-center gap-3 p-3 bg-[var(--nex-bg4)] rounded-lg"
                  >
                    <div className={cn(
                      "w-6 h-6 rounded flex items-center justify-center",
                      remessa.status === 'LUCRO' ? "bg-[var(--nex-green)]/20" : "bg-[var(--nex-red)]/20"
                    )}>
                      {remessa.status === 'LUCRO' ? (
                        <ChevronUp className="w-4 h-4 text-[var(--nex-green)]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[var(--nex-red)]" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{remessa.nome}</span>
                        {remessa.status === 'PREJUIZO' && (
                          <Badge className="bg-[var(--nex-red)]/10 text-[var(--nex-red)] border-[var(--nex-red)]/20 text-[9px]">
                            PREJUIZO
                          </Badge>
                        )}
                      </div>
                      <div className="text-[10px] text-[var(--nex-text3)]">
                        remessa · D: R$ {remessa.deposito.toFixed(2)} · S: R$ {remessa.saque.toFixed(2)}
                      </div>
                    </div>
                    <div className={cn(
                      "font-mono font-semibold",
                      remessa.resultado >= 0 ? "text-[var(--nex-green)]" : "text-[var(--nex-red)]"
                    )}>
                      {remessa.resultado >= 0 ? '+' : ''}R$ {remessa.resultado.toFixed(2).replace('.', ',')}
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-[var(--nex-red)]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4">
              <div className="font-semibold mb-3">Timeline</div>
              <div className="space-y-3 max-h-[250px] overflow-y-auto">
                {data.timeline.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded bg-[var(--nex-bg4)] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <DollarSign className="w-3.5 h-3.5 text-[var(--nex-text3)]" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">
                        {item.descricao}: <span className={item.valor >= 0 ? "text-[var(--nex-green)]" : "text-[var(--nex-red)]"}>
                          R$ {item.valor >= 0 ? '' : '-'}{Math.abs(item.valor).toFixed(2)}
                        </span>
                      </div>
                      {item.data && (
                        <div className="text-[10px] text-[var(--nex-text3)]">{item.data}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bau e Custos */}
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-4 h-4 text-[var(--nex-text3)]" />
              <span className="font-semibold">Bau e custos</span>
              <span className="text-xs text-[var(--nex-text3)]">Pre-configure para fechamento automatico</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1 block">
                  BAU (R$)
                </label>
                <Input 
                  type="number" 
                  defaultValue={0} 
                  className="bg-[var(--nex-bg4)] border-[var(--border)]" 
                />
              </div>
              <div>
                <label className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1 block">
                  CUSTO FIXO (R$)
                </label>
                <Input 
                  type="number" 
                  defaultValue={0} 
                  className="bg-[var(--nex-bg4)] border-[var(--border)]" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
