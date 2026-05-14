'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { 
  Link2, 
  Plus, 
  TrendingUp,
  Users,
  DollarSign,
  Target,
  Percent,
  ChevronUp,
  X
} from 'lucide-react';

// Types
interface Operador {
  id: string;
  nome: string;
  email: string;
  avatar?: string;
  role: 'Operador' | 'Admin';
  status: 'Ativo' | 'Inativo';
  metas: number;
  deps: number;
  lucro: number;
  aPagar?: number;
  acertoMedio?: number;
  mediaPorConta?: number;
  depositantes?: number;
}

// Mock data
const operadores: Operador[] = [
  { id: '1', nome: 'LUCAS', email: 'lucasmaia251213@hotmail.com', role: 'Operador', status: 'Ativo', metas: 4, deps: 323, lucro: 2956.00, aPagar: 1478.00, acertoMedio: 92, mediaPorConta: 9.15 },
  { id: '2', nome: 'RAFAEL FERRAZ', email: 'comitiva3spada@gmail.com', role: 'Operador', status: 'Ativo', metas: 5, deps: 289, lucro: 2889.00, aPagar: 1444.50, acertoMedio: 91, mediaPorConta: 10.00 },
  { id: '3', nome: 'Warley Henrique', email: 'warleyhenrique_22@hotmail.com', role: 'Operador', status: 'Ativo', metas: 5, deps: 305, lucro: 2788.00, aPagar: 1394.00, acertoMedio: 90, mediaPorConta: 9.14 },
  { id: '4', nome: 'Vitor Henrique', email: 'd2zinbr@gmail.com', role: 'Operador', status: 'Ativo', metas: 5, deps: 600, lucro: 2330.00, aPagar: 1165.00, acertoMedio: 88, mediaPorConta: 3.88 },
  { id: '5', nome: 'Daniel', email: 'danielr1228@gmail.com', role: 'Operador', status: 'Ativo', metas: 3, deps: 420, lucro: 2177.00, aPagar: 1088.50, acertoMedio: 85, mediaPorConta: 5.18 },
  { id: '6', nome: 'Diego Hilario', email: 'dhinvestinvest@gmail.com', role: 'Operador', status: 'Ativo', metas: 5, deps: 382, lucro: 2082.00, aPagar: 1041.00, acertoMedio: 87, mediaPorConta: 5.45 },
  { id: '7', nome: 'Antonio Luiz Inacio Monteiro de Alencar', email: 'luiz66740@gmail.com', role: 'Operador', status: 'Ativo', metas: 5, deps: 210, lucro: 2002.00, aPagar: 1001.00, acertoMedio: 89, mediaPorConta: 9.53 },
  { id: '8', nome: 'Henrique de vasconcelos lopes', email: 'henryyts426@gmail.com', role: 'Operador', status: 'Ativo', metas: 4, deps: 460, lucro: 1877.00, aPagar: 938.50, acertoMedio: 90, mediaPorConta: 4.08 },
  { id: '9', nome: 'Thiago Fernandes', email: 'thiagocampanharo@hotmail.com', role: 'Operador', status: 'Ativo', metas: 4, deps: 300, lucro: 1776.00, aPagar: 888.00, acertoMedio: 86, mediaPorConta: 5.92 },
  { id: '10', nome: 'Marciele Gouveia', email: 'marciele-sc@outlook.com', role: 'Operador', status: 'Ativo', metas: 1, deps: 5, lucro: 377.00, aPagar: 188.50, acertoMedio: 100, mediaPorConta: 75.40 },
  { id: '11', nome: 'NIGGA VINNI', email: 'tropadabetbetsky@gmail.com', role: 'Operador', status: 'Ativo', metas: 1, deps: 0, lucro: 0, aPagar: 0 },
  { id: '12', nome: 'Caua Canuto Clemente', email: 'caua.canuto13@gmail.com', role: 'Operador', status: 'Ativo', metas: 1, deps: 0, lucro: 567.00, aPagar: 283.50 },
  { id: '13', nome: 'Henry Quirino dos Santos Junior', email: 'astrounstoppable@gmail.com', role: 'Operador', status: 'Ativo', metas: 2, deps: 0, lucro: 360.00, aPagar: 180.00 },
  { id: '14', nome: 'Sergio Roberto Guimaraes Neto', email: '99sergio00guimaraes@gmail.com', role: 'Operador', status: 'Ativo', metas: 2, deps: 0, lucro: 922.00, aPagar: 461.00 },
  { id: '15', nome: 'Mayke Santos', email: 'maykesantosdev@gmail.com', role: 'Operador', status: 'Ativo', metas: 3, deps: 0, lucro: 364.00, aPagar: 182.00 },
];

const tabs = ['Ranking', 'Equipe', 'Folha de pagamento', 'Configuracoes'];
const periodFilters = ['Hoje', '7 dias', '30 dias', 'Tudo'];

interface OperadorDetailPanelProps {
  operador: Operador | null;
  onClose: () => void;
}

function OperadorDetailPanel({ operador, onClose }: OperadorDetailPanelProps) {
  if (!operador) return null;

  return (
    <div className="fixed top-0 right-0 w-[340px] h-full bg-[var(--nex-bg2)] border-l border-[var(--border)] shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 bg-[var(--nex-bg4)] border border-[var(--border)]">
            <AvatarFallback className="bg-[var(--nex-bg4)] text-[var(--nex-text)] font-semibold">
              {operador.nome.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-semibold">{operador.nome}</div>
            <div className="text-xs text-[var(--nex-text3)]">{operador.email}</div>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Lucro Final */}
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">LUCRO FINAL</div>
          <div className="text-3xl font-bold text-[var(--nex-green)] font-mono">
            +R$ {operador.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
            <div className="text-[9px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">ACERTO</div>
            <div className="text-lg font-bold font-mono">{operador.acertoMedio || 100}%</div>
          </div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
            <div className="text-[9px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">DEPOSITANTES</div>
            <div className="text-lg font-bold font-mono">{operador.deps}</div>
          </div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
            <div className="text-[9px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">REMESSAS</div>
            <div className="text-lg font-bold font-mono">8</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
            <div className="text-[9px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">METAS</div>
            <div className="text-lg font-bold font-mono">{operador.metas}</div>
          </div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
            <div className="text-[9px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">LUCRO/REMESSA</div>
            <div className="text-lg font-bold font-mono text-[var(--nex-green)]">R$47,13</div>
          </div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
            <div className="text-[9px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">TENDENCIA</div>
            <div className="text-lg font-semibold">Estavel</div>
          </div>
        </div>

        {/* Evolucao Semanal */}
        <div>
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-3">EVOLUCAO SEMANAL</div>
          <div className="flex items-end gap-2 h-12">
            {[60, 80, 70, 90, 85, 100].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div 
                  className="w-full bg-[var(--nex-text3)] rounded-sm"
                  style={{ height: `${height * 0.4}px` }}
                />
                <span className="text-[9px] text-[var(--nex-text3)]">S{i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Insights */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Target className="w-3.5 h-3.5 text-[var(--nex-text3)]" />
            <span className="text-xs font-semibold">Insights</span>
          </div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3">
            <p className="text-xs text-[var(--nex-text2)]">
              Alta taxa de acerto — operador consistente.
            </p>
          </div>
        </div>

        {/* Recomendacao */}
        <div className="bg-[var(--nex-green)]/10 border border-[var(--nex-green)]/20 rounded-lg p-3">
          <div className="text-[9px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">RECOMENDACAO</div>
          <div className="text-sm font-semibold text-[var(--nex-green)]">Aumentar volume</div>
          <p className="text-xs text-[var(--nex-text2)] mt-1">
            Boa consistencia. Escalar pode aumentar retorno.
          </p>
        </div>

        {/* Historico */}
        <div>
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2">HISTORICO</div>
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">W1</div>
              <div className="text-[10px] text-[var(--nex-text3)]">12/05/2026</div>
            </div>
            <div className="text-sm font-bold font-mono text-[var(--nex-green)]">
              +R$ 377,00
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OperadoresPage() {
  const [activeTab, setActiveTab] = useState('Ranking');
  const [activePeriod, setActivePeriod] = useState('Tudo');
  const [selectedOperador, setSelectedOperador] = useState<Operador | null>(null);

  // Calculos
  const totalOperadores = operadores.length;
  const operadoresAtivos = operadores.filter(o => o.status === 'Ativo').length;
  const totalDepositantes = operadores.reduce((sum, o) => sum + o.deps, 0);
  const acertoMedio = 90.0;
  const lucroEquipe = operadores.reduce((sum, o) => sum + o.lucro, 0);
  const totalAPagar = operadores.reduce((sum, o) => sum + (o.aPagar || 0), 0);

  const renderRanking = () => (
    <>
      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">OPERADORES</div>
          <div className="text-2xl font-bold">{totalOperadores}</div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">ATIVOS</div>
          <div className="text-2xl font-bold">{operadoresAtivos}</div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">DEPOSITANTES TOTAIS</div>
          <div className="text-2xl font-bold">{totalDepositantes.toLocaleString()}</div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">ACERTO MEDIO</div>
          <div className="text-2xl font-bold">{acertoMedio}<span className="text-base text-[var(--nex-text3)]">%</span></div>
        </div>
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">LUCRO EQUIPE</div>
          <div className="text-2xl font-bold text-[var(--nex-green)] font-mono">
            R$ {lucroEquipe.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Ranking List */}
      <div className="space-y-3">
        {operadores.slice(0, 10).map((op, index) => {
          const maxLucro = Math.max(...operadores.map(o => o.lucro));
          const progressWidth = (op.lucro / maxLucro) * 100;
          
          return (
            <div 
              key={op.id}
              className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 hover:bg-[var(--nex-bg4)] transition-colors cursor-pointer"
              onClick={() => setSelectedOperador(op)}
            >
              <div className="flex items-center gap-4">
                {/* Position */}
                <div className="w-10 h-10 rounded-lg bg-[var(--nex-bg4)] border border-[var(--border)] flex items-center justify-center text-sm font-bold text-[var(--nex-text3)]">
                  {index + 1}
                </div>
                
                {/* Avatar */}
                <Avatar className="h-10 w-10 bg-[var(--nex-bg4)] border border-[var(--border)]">
                  <AvatarFallback className="bg-[var(--nex-bg4)] text-[var(--nex-text)] font-semibold">
                    {op.nome.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{op.nome}</span>
                    <TrendingUp className="w-3.5 h-3.5 text-[var(--nex-green)]" />
                    <Badge variant="outline" className="text-[10px] px-2 py-0 h-5 border-[var(--border)]">
                      Top performer
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-[var(--nex-text3)]">
                    <span>{op.deps} deps</span>
                    <span>{op.metas} metas</span>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-[var(--nex-blue)]/30 text-[var(--nex-blue)] bg-[var(--nex-blue)]/10">
                      R$ {op.mediaPorConta?.toFixed(2) || '0.00'}/conta
                    </Badge>
                  </div>
                </div>
                
                {/* Lucro */}
                <div className="text-right">
                  <div className="text-lg font-bold font-mono text-[var(--nex-green)]">
                    +R$ {op.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-[10px] text-[var(--nex-text3)]">
                    {op.deps} depositantes
                  </div>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="mt-3 h-1 bg-[var(--border)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[var(--nex-green)] to-[var(--nex-blue)] rounded-full"
                  style={{ width: `${progressWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );

  const renderEquipe = () => (
    <>
      {/* Convites */}
      <div className="bg-gradient-to-r from-[var(--nex-green)]/20 to-[var(--nex-green)]/5 border border-[var(--nex-green)]/20 rounded-xl p-5 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-[var(--nex-green)]/20 flex items-center justify-center">
            <Link2 className="w-5 h-5 text-[var(--nex-green)]" />
          </div>
          <div>
            <div className="font-semibold">Convites para operadores</div>
            <div className="text-xs text-[var(--nex-text3)]">
              Gere links unicos para cada novo membro da equipe
            </div>
          </div>
        </div>
        <Button className="bg-[var(--nex-red)] hover:bg-[var(--nex-red)]/90 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Gerar link de convite
        </Button>
      </div>

      {/* Equipe List */}
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-4 h-4 text-[var(--nex-text3)]" />
        <span className="font-semibold">Equipe ({operadores.length})</span>
      </div>

      <div className="space-y-2">
        {operadores.map((op) => (
          <div 
            key={op.id}
            className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4 flex items-center gap-4 hover:bg-[var(--nex-bg4)] transition-colors cursor-pointer"
            onClick={() => setSelectedOperador(op)}
          >
            <Avatar className="h-10 w-10 bg-[var(--nex-bg4)] border border-[var(--border)]">
              <AvatarFallback className="bg-[var(--nex-bg4)] text-[var(--nex-text)] font-semibold">
                {op.nome.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{op.nome}</span>
                <Badge variant="outline" className="text-[10px] px-2 py-0 h-5 border-[var(--border)]">
                  {op.role}
                </Badge>
              </div>
              <div className="text-xs text-[var(--nex-text3)]">{op.email}</div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--nex-green)]" />
              <span className="text-xs text-[var(--nex-text3)]">{op.status}</span>
            </div>
            
            <div className="text-right">
              <div className="font-bold font-mono text-[var(--nex-green)]">
                +R$ {op.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-[var(--nex-text3)]">
                {op.metas} metas
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const renderFolhaPagamento = () => (
    <>
      {/* Period Filter */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {periodFilters.map((period) => (
            <button
              key={period}
              onClick={() => setActivePeriod(period)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                activePeriod === period
                  ? "bg-[var(--nex-bg4)] text-[var(--nex-text)]"
                  : "text-[var(--nex-text3)] hover:text-[var(--nex-text)]"
              )}
            >
              {period}
            </button>
          ))}
        </div>
        
        <div className="text-right">
          <div className="text-3xl font-bold text-[var(--nex-red)] font-mono">
            R$ {totalAPagar.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-[var(--nex-text3)]">Total a pagar</div>
        </div>
      </div>

      <div className="text-xs text-[var(--nex-text3)] mb-4">
        Modelo: <span className="text-[var(--nex-text)] font-semibold">50% do lucro</span>
      </div>

      {/* Table */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="text-left text-[10px] text-[var(--nex-text3)] uppercase tracking-wider px-5 py-3">Operador</th>
              <th className="text-center text-[10px] text-[var(--nex-text3)] uppercase tracking-wider px-3 py-3">Metas</th>
              <th className="text-center text-[10px] text-[var(--nex-text3)] uppercase tracking-wider px-3 py-3">Deps</th>
              <th className="text-right text-[10px] text-[var(--nex-text3)] uppercase tracking-wider px-3 py-3">Lucro</th>
              <th className="text-right text-[10px] text-[var(--nex-text3)] uppercase tracking-wider px-5 py-3">A Pagar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {operadores.map((op) => (
              <tr 
                key={op.id} 
                className="hover:bg-white/[0.02] cursor-pointer"
                onClick={() => setSelectedOperador(op)}
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8 bg-[var(--nex-bg4)] border border-[var(--border)]">
                      <AvatarFallback className="bg-[var(--nex-bg4)] text-[var(--nex-text)] text-sm font-semibold">
                        {op.nome.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold text-sm">{op.nome}</div>
                      <div className="text-[10px] text-[var(--nex-text3)]">{op.email}</div>
                    </div>
                  </div>
                </td>
                <td className="text-center text-sm font-mono">{op.metas}</td>
                <td className="text-center text-sm font-mono">{op.deps}</td>
                <td className="text-right text-sm font-mono text-[var(--nex-green)]">
                  +R$ {op.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="text-[var(--nex-red)] font-bold font-mono">
                    R$ {(op.aPagar || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-[10px] text-[var(--nex-text3)]">50% lucro</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  const renderConfiguracoes = () => (
    <div className="space-y-6">
      {/* Modelo de operacao */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-6">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-4 h-4 text-[var(--nex-text3)]" />
          <span className="font-semibold">Modelo de operacao padrao</span>
        </div>
        <p className="text-xs text-[var(--nex-text3)] mb-4">Pode ser alterado por meta</p>
        
        <div className="grid grid-cols-2 gap-3">
          <button className="p-4 bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg text-left hover:border-[var(--nex-green)]/50 transition-colors">
            <div className="font-semibold">Salario + Bau</div>
            <div className="text-xs text-[var(--nex-text3)]">Com contrato de plataforma</div>
          </button>
          <button className="p-4 bg-[var(--nex-red)]/10 border border-[var(--nex-red)]/30 rounded-lg text-left">
            <div className="font-semibold text-[var(--nex-red)]">Apenas Bau</div>
            <div className="text-xs text-[var(--nex-red)]/70">Sem contrato, lucro so do bau</div>
          </button>
        </div>
      </div>

      {/* Pagamento de operadores */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="w-4 h-4 text-[var(--nex-text3)]" />
          <span className="font-semibold">Pagamento de operadores</span>
        </div>
        
        <div className="grid grid-cols-3 gap-3 mb-4">
          <button className="p-4 bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg text-left hover:border-[var(--nex-text3)]/50 transition-colors">
            <div className="font-semibold">Fixo por depositante</div>
            <div className="text-xs text-[var(--nex-text3)]">Ex: R$ 2,00 por dep</div>
          </button>
          <button className="p-4 bg-[var(--nex-bg4)] border-2 border-[var(--nex-text)] rounded-lg text-left">
            <div className="font-semibold">% do lucro final</div>
            <div className="text-xs text-[var(--nex-text3)]">Ex: 15% do lucro</div>
          </button>
          <button className="p-4 bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg text-left hover:border-[var(--nex-text3)]/50 transition-colors">
            <div className="font-semibold">Divisao de resultado</div>
            <div className="text-xs text-[var(--nex-text3)]">Split lucro e prejuizo</div>
          </button>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm text-[var(--nex-text2)]">Percentual (%)</span>
          <Input 
            type="number" 
            defaultValue={50} 
            className="w-20 bg-[var(--nex-bg4)] border-[var(--border)]" 
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight italic">Operadores</h1>
        <p className="text-sm text-[var(--nex-text3)] mt-1">
          Ranking, performance, folha de pagamento e configuracoes
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[var(--border)] mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "pb-3 text-sm font-medium transition-colors relative",
              activeTab === tab
                ? "text-[var(--nex-text)]"
                : "text-[var(--nex-text3)] hover:text-[var(--nex-text)]"
            )}
          >
            {tab}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--nex-text)]" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'Ranking' && renderRanking()}
      {activeTab === 'Equipe' && renderEquipe()}
      {activeTab === 'Folha de pagamento' && renderFolhaPagamento()}
      {activeTab === 'Configuracoes' && renderConfiguracoes()}

      {/* Detail Panel */}
      <OperadorDetailPanel 
        operador={selectedOperador} 
        onClose={() => setSelectedOperador(null)} 
      />
    </div>
  );
}
