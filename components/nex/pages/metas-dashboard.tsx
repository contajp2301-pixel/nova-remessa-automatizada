'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Lightbulb, 
  AlertTriangle, 
  CheckCircle,
  Trash2,
  RotateCcw,
  Activity,
  X
} from 'lucide-react';

const tabs = ['Visao geral', 'Minha operacao', 'Metas & Fechamento', 'Lixeira'];
const statusFilters = ['Todas', 'Ativas', 'Finalizadas', 'Fechadas'];
const periodFilters = ['Tudo', 'Hoje', 'Ontem', '7 dias', '30 dias'];

interface Meta {
  id: string;
  titulo: string;
  rede: string;
  status: 'EM LUCRO' | 'EM PREJUIZO' | 'CONCLUIDA';
  isLive?: boolean;
  contas: number;
  remessas: number;
  progresso: number;
  progressoMax: number;
  resultado: number;
  data: string;
  descricao?: string;
}

interface MetaExcluida {
  id: string;
  titulo: string;
  operador: string;
  remessas: number;
  resultado: number;
  excluidaEm: string;
}

const metas: Meta[] = [
  { id: '1', titulo: '50 DEP VOY', rede: 'VOY', status: 'EM PREJUIZO', isLive: true, contas: 50, remessas: 11, progresso: 50, progressoMax: 50, resultado: -140.00, data: '12/05/26', descricao: '2 perdas seguidas' },
  { id: '2', titulo: '80 DEP VOY', rede: 'VOY', status: 'EM LUCRO', isLive: true, contas: 80, remessas: 11, progresso: 80, progressoMax: 80, resultado: 191.00, data: '12/05/26', descricao: 'Oscilando' },
  { id: '3', titulo: '80 DEP VOY', rede: 'VOY', status: 'EM LUCRO', isLive: true, contas: 80, remessas: 11, progresso: 51, progressoMax: 80, resultado: 256.00, data: '12/05/26', descricao: 'Boa consistencia' },
  { id: '4', titulo: '78 DEP VOY', rede: 'VOY', status: 'EM LUCRO', isLive: true, contas: 78, remessas: 16, progresso: 76, progressoMax: 78, resultado: 408.00, data: '13/05/26', descricao: 'Boa consistencia' },
  { id: '5', titulo: '100 DEP WE', rede: 'WE', status: 'EM LUCRO', isLive: true, contas: 100, remessas: 5, progresso: 25, progressoMax: 100, resultado: 507.00, data: '11/05/26', descricao: 'Boa consistencia' },
  { id: '6', titulo: '50 DEP WE', rede: 'WE', status: 'CONCLUIDA', contas: 50, remessas: 2, progresso: 50, progressoMax: 50, resultado: -449.00, data: '10/05/26' },
  { id: '7', titulo: '50 DEP WE', rede: 'WE', status: 'CONCLUIDA', contas: 50, remessas: 10, progresso: 50, progressoMax: 50, resultado: -294.00, data: '11/05/26' },
  { id: '8', titulo: '10 DEP VOY', rede: 'VOY', status: 'CONCLUIDA', contas: 10, remessas: 10, progresso: 10, progressoMax: 10, resultado: -201.00, data: '13/05/26' },
  { id: '9', titulo: '80 DEP W1', rede: 'W1', status: 'CONCLUIDA', contas: 80, remessas: 8, progresso: 80, progressoMax: 80, resultado: -48.00, data: '11/05/26' },
  { id: '10', titulo: '50 DEP W1', rede: 'W1', status: 'CONCLUIDA', contas: 50, remessas: 12, progresso: 50, progressoMax: 50, resultado: -5.00, data: '10/05/26' },
  { id: '11', titulo: '72 DEP W1', rede: 'W1', status: 'CONCLUIDA', contas: 72, remessas: 9, progresso: 72, progressoMax: 72, resultado: 22.00, data: '11/05/26' },
  { id: '12', titulo: '200 DEP WE', rede: 'WE', status: 'CONCLUIDA', contas: 200, remessas: 9, progresso: 200, progressoMax: 200, resultado: 77.00, data: '11/05/26' },
];

const metasExcluidas: MetaExcluida[] = [
  { id: '1', titulo: 'w1', operador: 'Operador', remessas: 0, resultado: 0, excluidaEm: '12/05/26, 21:17' },
  { id: '2', titulo: 'sadad', operador: 'Vitor Henrique', remessas: 0, resultado: 0, excluidaEm: '12/05/26, 21:17' },
  { id: '3', titulo: 'edfdrg', operador: 'Caua Canuto Clemente', remessas: 0, resultado: 0, excluidaEm: '12/05/26, 21:17' },
  { id: '4', titulo: 'a', operador: 'Operador', remessas: 0, resultado: 0, excluidaEm: '12/05/26, 21:16' },
  { id: '5', titulo: 'xzc', operador: 'Vitor Henrique', remessas: 0, resultado: 0, excluidaEm: '12/05/26, 03:40' },
  { id: '6', titulo: 'meta maio WE', operador: 'Caua Canuto Clemente', remessas: 0, resultado: 0, excluidaEm: '12/05/26, 03:40' },
  { id: '7', titulo: 'CACHORRO', operador: 'Operador', remessas: 0, resultado: 0, excluidaEm: '12/05/26, 00:52' },
];

function MetaCard({ meta }: { meta: Meta }) {
  const isLucro = meta.resultado >= 0;
  const isPrejuizo = meta.status === 'EM PREJUIZO';
  const isConcluida = meta.status === 'CONCLUIDA';
  
  return (
    <div className={cn(
      "bg-[var(--nex-bg3)] border rounded-xl p-4 hover:bg-[var(--nex-bg4)] transition-colors",
      isPrejuizo ? "border-[var(--nex-red)]/30" : isConcluida ? "border-[var(--nex-blue)]/30" : "border-[var(--nex-green)]/30"
    )}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Badge className={cn(
            "text-[9px] px-2 py-0.5",
            isPrejuizo 
              ? "bg-[var(--nex-red)]/10 text-[var(--nex-red)] border-[var(--nex-red)]/20" 
              : isConcluida
              ? "bg-[var(--nex-blue)]/10 text-[var(--nex-blue)] border-[var(--nex-blue)]/20"
              : "bg-[var(--nex-green)]/10 text-[var(--nex-green)] border-[var(--nex-green)]/20"
          )}>
            {meta.status}
          </Badge>
          {isPrejuizo && <AlertTriangle className="w-3.5 h-3.5 text-[var(--nex-red)]" />}
        </div>
        {meta.isLive && (
          <Badge className="bg-[var(--nex-bg4)] text-[var(--nex-text3)] border-0 text-[9px]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--nex-green)] mr-1.5 animate-pulse" />
            LIVE
          </Badge>
        )}
      </div>
      
      <div className="flex items-center gap-2 mb-1">
        <span className={cn(
          "w-2 h-2 rounded-full",
          meta.rede === 'VOY' ? "bg-[#e53e3e]" : meta.rede === 'WE' ? "bg-[#4299e1]" : "bg-[#9f7aea]"
        )} />
        <span className="font-semibold">{meta.titulo}</span>
      </div>
      
      {meta.descricao && (
        <p className={cn(
          "text-xs mb-2",
          isPrejuizo ? "text-[var(--nex-red)]" : "text-[var(--nex-text3)]"
        )}>
          {meta.descricao}
        </p>
      )}
      
      <div className="text-[10px] text-[var(--nex-text3)] mb-3">
        {meta.data} · {meta.remessas} remessas
      </div>
      
      <div className="mb-2">
        <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">PROGRESSO</div>
        <div className="flex items-center justify-between text-xs mb-1">
          <Progress 
            value={(meta.progresso / meta.progressoMax) * 100} 
            className={cn(
              "h-1.5 flex-1 mr-3",
              isPrejuizo ? "bg-[var(--nex-red)]/20" : isConcluida ? "bg-[var(--nex-blue)]/20" : "bg-[var(--nex-green)]/20"
            )}
          />
          <span className="text-[var(--nex-text3)] font-mono">{meta.progresso}/{meta.progressoMax}</span>
        </div>
      </div>
      
      <div>
        <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">
          {isConcluida ? 'LUCRO FINAL' : 'RESULTADO'}
        </div>
        <div className={cn(
          "text-xl font-bold font-mono",
          meta.resultado >= 0 ? "text-[var(--nex-green)]" : "text-[var(--nex-red)]"
        )}>
          {meta.resultado >= 0 ? '+' : '-'}R$ {Math.abs(meta.resultado).toFixed(2).replace('.', ',')}
        </div>
      </div>
    </div>
  );
}

export function MetasDashboardPage() {
  const [activeTab, setActiveTab] = useState('Metas & Fechamento');
  const [activeStatus, setActiveStatus] = useState('Todas');
  const [activePeriod, setActivePeriod] = useState('Tudo');

  const metasEmLucro = metas.filter(m => m.status === 'EM LUCRO').length;
  const metasEmPrejuizo = metas.filter(m => m.status === 'EM PREJUIZO').length;
  const metasConcluidas = metas.filter(m => m.status === 'CONCLUIDA').length;

  const lucroConsolidado = 33201.00;
  const totalDepositado = 293013.00;
  const totalSacado = 314906.00;
  const totalMetas = 67;
  const totalDepositantes = 5759;

  const renderVisaoGeral = () => (
    <div className="space-y-4">
      {/* Status Banner */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--nex-green)]" />
          <div>
            <div className="font-semibold">Status: Saudavel</div>
            <div className="text-xs text-[var(--nex-text3)]">Operacao acelerando — resultado consistente</div>
          </div>
        </div>
        <span className="text-xs text-[var(--nex-text3)]">Atualizado agora</span>
      </div>

      {/* Lucro do Dia */}
      <div className="bg-[var(--nex-green)]/10 border border-[var(--nex-green)]/20 rounded-xl p-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--nex-green)]" />
          <span className="text-sm">
            Lucro do dia: <span className="text-[var(--nex-green)] font-bold">+R$ 9.486,00</span> — operacao no positivo
          </span>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-[1fr_380px] gap-4">
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs text-[var(--nex-text3)]">Lucro consolidado · desde o inicio</div>
            <div className="flex gap-1">
              {['Tudo', 'Hoje', 'Ontem', '7d', '30d'].map(p => (
                <button 
                  key={p}
                  className={cn(
                    "px-2 py-1 text-xs rounded",
                    p === 'Tudo' ? "bg-[var(--nex-bg4)] text-[var(--nex-text)]" : "text-[var(--nex-text3)]"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          
          <div className="text-5xl font-bold text-[var(--nex-green)] font-mono mb-6">
            +R$ {lucroConsolidado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-[var(--nex-text3)]">Metas fechadas</div>
              <div className="text-2xl font-bold">62</div>
            </div>
            <div>
              <div className="text-xs text-[var(--nex-text3)]">Operadores</div>
              <div className="text-2xl font-bold">18</div>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 flex justify-between">
            <span className="text-sm text-[var(--nex-text3)]">Total depositado</span>
            <span className="font-mono font-semibold">R$ {totalDepositado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 flex justify-between">
            <span className="text-sm text-[var(--nex-text3)]">Total sacado</span>
            <span className="font-mono font-semibold">R$ {totalSacado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 flex justify-between">
            <span className="text-sm text-[var(--nex-text3)]">Metas</span>
            <span className="font-mono font-semibold">{totalMetas}</span>
          </div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 flex justify-between">
            <span className="text-sm text-[var(--nex-text3)]">Depositantes</span>
            <span className="font-mono font-semibold text-[var(--nex-blue)]">{totalDepositantes.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Leitura da Operacao */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-6">
        <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-4">LEITURA DA OPERACAO</div>
        <div className="grid grid-cols-3 gap-8">
          <div>
            <div className="text-xs text-[var(--nex-text3)] mb-1">Melhor rede</div>
            <div className="text-2xl font-bold">VOY</div>
            <div className="text-xs text-[var(--nex-green)]">+R$ 677,09/meta</div>
          </div>
          <div>
            <div className="text-xs text-[var(--nex-text3)] mb-1">Risco operacional</div>
            <div className="text-2xl font-bold">Nenhum</div>
            <div className="text-xs text-[var(--nex-text3)]">Todas as redes positivas</div>
          </div>
          <div>
            <div className="text-xs text-[var(--nex-text3)] mb-1">Operador em alta</div>
            <div className="text-2xl font-bold">LUCAS</div>
            <div className="text-xs text-[var(--nex-green)]">+R$ 2.956,00 · 1 ativa</div>
          </div>
        </div>
      </div>

      {/* Previsao */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-6">
        <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-4">PREVISAO</div>
        <div className="grid grid-cols-3 gap-8">
          <div>
            <div className="text-xs text-[var(--nex-text3)] mb-1">Media por meta</div>
            <div className="text-2xl font-bold text-[var(--nex-green)] font-mono">+R$ 535,50</div>
          </div>
          <div>
            <div className="text-xs text-[var(--nex-text3)] mb-1">Media por conta</div>
            <div className="text-2xl font-bold text-[var(--nex-green)] font-mono">+R$ 5,77</div>
          </div>
          <div>
            <div className="text-xs text-[var(--nex-text3)] mb-1">Projecao · 50 contas</div>
            <div className="text-2xl font-bold text-[var(--nex-green)] font-mono">+R$ 288,50</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMetasFechamento = () => (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Select defaultValue="todos">
            <SelectTrigger className="w-[160px] h-9 bg-transparent border-[var(--border)]">
              <SelectValue placeholder="Todos operadores" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos operadores</SelectItem>
            </SelectContent>
          </Select>
          
          <div className="flex gap-1 bg-[var(--nex-bg3)] rounded-lg p-1">
            {statusFilters.map((status) => (
              <button
                key={status}
                onClick={() => setActiveStatus(status)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                  activeStatus === status
                    ? "bg-[var(--nex-bg4)] text-[var(--nex-text)]"
                    : "text-[var(--nex-text3)] hover:text-[var(--nex-text)]"
                )}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex gap-1 bg-[var(--nex-bg3)] rounded-lg p-1">
          {periodFilters.map((period) => (
            <button
              key={period}
              onClick={() => setActivePeriod(period)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                activePeriod === period
                  ? "bg-[var(--nex-bg4)] text-[var(--nex-text)]"
                  : "text-[var(--nex-text3)] hover:text-[var(--nex-text)]"
              )}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Leitura da Operacao */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--nex-bg4)] flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-[var(--nex-text3)]" />
            </div>
            <div>
              <div className="font-semibold">Leitura da operacao</div>
              <div className="text-[10px] text-[var(--nex-text3)]">Analise automatica em tempo real</div>
            </div>
          </div>
          <Badge className="bg-[var(--nex-bg4)] text-[var(--nex-green)] border-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--nex-green)] mr-1.5" />
            AO VIVO
          </Badge>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-[var(--nex-red)]/10">
            <span className="w-2 h-2 rounded-full bg-[var(--nex-red)]" />
            <span className="text-sm">2 metas em sequencia negativa</span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-[var(--nex-blue)]/10">
            <span className="w-2 h-2 rounded-full bg-[var(--nex-blue)]" />
            <span className="text-sm">Metas com ~97 contas estao performando melhor</span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-[var(--nex-text3)]/10">
            <span className="w-2 h-2 rounded-full bg-[var(--nex-text3)]" />
            <span className="text-sm">4 de 5 metas ativas no positivo</span>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[var(--nex-bg3)] border border-l-4 border-l-[var(--nex-green)] border-[var(--border)] rounded-xl p-4">
          <div className="text-3xl font-bold">{metasEmLucro} <span className="text-sm font-normal text-[var(--nex-text3)]">metas</span></div>
          <div className="text-xs text-[var(--nex-text3)] uppercase">EM LUCRO</div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-l-4 border-l-[var(--nex-red)] border-[var(--border)] rounded-xl p-4 relative">
          <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[var(--nex-red)] animate-pulse" />
          <div className="text-3xl font-bold">{metasEmPrejuizo} <span className="text-sm font-normal text-[var(--nex-text3)]">metas</span></div>
          <div className="text-xs text-[var(--nex-text3)] uppercase">EM PREJUIZO</div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-l-4 border-l-[var(--nex-blue)] border-[var(--border)] rounded-xl p-4">
          <div className="text-3xl font-bold">{metasConcluidas} <span className="text-sm font-normal text-[var(--nex-text3)]">metas</span></div>
          <div className="text-xs text-[var(--nex-text3)] uppercase">CONCLUIDAS</div>
        </div>
      </div>

      {/* Metas Grid */}
      <div className="grid grid-cols-3 gap-3">
        {metas.map((meta) => (
          <MetaCard key={meta.id} meta={meta} />
        ))}
      </div>
    </div>
  );

  const renderLixeira = () => (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[var(--nex-bg4)] flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-[var(--nex-text3)]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg italic">Lixeira</span>
              <Badge className="bg-[var(--nex-red)]/10 text-[var(--nex-red)] border-[var(--nex-red)]/20">
                AREA SECUNDARIA
              </Badge>
            </div>
            <div className="text-xs text-[var(--nex-text3)]">
              Metas excluidas · restaurar ou remover permanentemente
            </div>
          </div>
        </div>
        <div className="text-xl font-bold">
          {metasExcluidas.length} <span className="text-sm font-normal text-[var(--nex-text3)]">ITEMS</span>
        </div>
      </div>

      {/* Deleted Items */}
      <div className="space-y-2">
        {metasExcluidas.map((meta) => (
          <div 
            key={meta.id}
            className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-lg bg-[var(--nex-bg4)] flex items-center justify-center text-xs font-bold text-[var(--nex-text3)]">
              WE
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{meta.titulo}</span>
                <Badge className="bg-[var(--nex-red)]/10 text-[var(--nex-red)] border-[var(--nex-red)]/20 text-[9px]">
                  EXCLUIDA
                </Badge>
              </div>
              <div className="text-xs text-[var(--nex-text3)]">
                {meta.operador} · {meta.remessas} remessas · <span className="text-[var(--nex-green)]">+R$ {meta.resultado.toFixed(2)}</span>
              </div>
              <div className="text-[10px] text-[var(--nex-text3)]">
                Excluida em {meta.excluidaEm}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                size="sm" 
                className="bg-[var(--nex-green)]/10 text-[var(--nex-green)] hover:bg-[var(--nex-green)]/20 border-0"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Restaurar
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                className="border-[var(--nex-red)]/30 text-[var(--nex-red)] hover:bg-[var(--nex-red)]/10"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                Excluir
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-6 flex-1 overflow-y-auto">
      {/* Live Status */}
      <div className="flex items-center gap-2 mb-4 text-sm text-[var(--nex-text3)]">
        <span className="w-2 h-2 rounded-full bg-[var(--nex-green)] animate-pulse" />
        Dados em tempo real
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-[var(--nex-bg3)] rounded-lg p-1 w-fit mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-colors",
              activeTab === tab
                ? "bg-[var(--nex-bg4)] text-[var(--nex-text)]"
                : "text-[var(--nex-text3)] hover:text-[var(--nex-text)]"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'Visao geral' && renderVisaoGeral()}
      {activeTab === 'Metas & Fechamento' && renderMetasFechamento()}
      {activeTab === 'Lixeira' && renderLixeira()}
      {activeTab === 'Minha operacao' && renderVisaoGeral()}
    </div>
  );
}
