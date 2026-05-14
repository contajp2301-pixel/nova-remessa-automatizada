'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  RefreshCw, 
  Filter,
  Calendar,
  TrendingUp,
  TrendingDown,
  Target,
  AlertCircle,
  CheckCircle,
  ChevronUp,
  Edit2,
  Activity
} from 'lucide-react';

const tabs = ['Visao Geral', 'Evolucao', 'Historico'];
const periodFilters = ['Hoje', 'Ontem', '7 dias', '30 dias'];

export function FaturamentoPage() {
  const [activeTab, setActiveTab] = useState('Visao Geral');
  const [activePeriod, setActivePeriod] = useState('30 dias');

  // Mock data
  const receitaConsolidada = 33201.00;
  const lucroBruto = 54972.00;
  const totalDepositado = 293013.00;
  const totalSacado = 314906.00;
  const taxaAcerto = 64;
  const fechadas = 62;
  const remessas = 959;
  const operadores = 18;

  const metaGlobal = 100000.00;
  const metaAtingido = 33201.00;
  const metaFalta = metaGlobal - metaAtingido;
  const metaProgress = (metaAtingido / metaGlobal) * 100;

  return (
    <div className="p-6 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight italic">Faturamento</h1>
          <p className="text-sm text-[var(--nex-text3)] mt-1">
            Painel financeiro
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="bg-transparent text-[var(--nex-text2)] border-[var(--border)] hover:bg-[var(--nex-bg3)]"
          >
            Apresentacao
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-transparent text-[var(--nex-text2)] border-[var(--border)] hover:bg-[var(--nex-bg3)]"
          >
            Atualizar
          </Button>
        </div>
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

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="flex items-center gap-2 text-[var(--nex-red)]">
          <Filter className="w-4 h-4" />
          <span className="text-sm font-medium">FILTROS</span>
        </div>
        
        <div className="flex items-center gap-1 bg-[var(--nex-bg3)] rounded-lg p-1">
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

        <Button variant="outline" size="sm" className="h-8 bg-transparent border-[var(--border)] text-[var(--nex-text3)]">
          <Calendar className="w-3.5 h-3.5 mr-2" />
          dd/mm/aaaa
        </Button>
        
        <Button variant="outline" size="sm" className="h-8 bg-transparent border-[var(--border)] text-[var(--nex-text3)]">
          <Calendar className="w-3.5 h-3.5 mr-2" />
          dd/mm/aaaa
        </Button>

        <Select defaultValue="todos">
          <SelectTrigger className="w-[160px] h-8 bg-transparent border-[var(--border)]">
            <SelectValue placeholder="Todos operadores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos operadores</SelectItem>
          </SelectContent>
        </Select>

        <Select defaultValue="todas">
          <SelectTrigger className="w-[140px] h-8 bg-transparent border-[var(--border)]">
            <SelectValue placeholder="Todas redes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas redes</SelectItem>
          </SelectContent>
        </Select>

        <Select defaultValue="lucro">
          <SelectTrigger className="w-[160px] h-8 bg-transparent border-[var(--border)]">
            <SelectValue placeholder="Lucro + Prejuizo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="lucro">Lucro + Prejuizo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-[1fr_380px] gap-4 mb-6">
        {/* Left - Receita Consolidada */}
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1 h-4 bg-[var(--nex-green)] rounded-full" />
            <span className="text-[10px] text-[var(--nex-red)] uppercase tracking-wider font-semibold">RECEITA CONSOLIDADA</span>
          </div>
          <p className="text-xs text-[var(--nex-text3)] mb-4">
            Lucro final da operacao — apos custos
          </p>
          
          <div className="text-5xl font-bold text-[var(--nex-green)] font-mono mb-4">
            R$ {receitaConsolidada.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          
          <p className="text-xs text-[var(--nex-text3)] mb-6">
            Sem variacao significativa vs semana anterior
          </p>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">FECHADAS</div>
              <div className="text-2xl font-bold">{fechadas}</div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">REMESSAS</div>
              <div className="text-2xl font-bold">{remessas}</div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">OPERADORES</div>
              <div className="text-2xl font-bold">{operadores}</div>
            </div>
          </div>
        </div>

        {/* Right - Stats Cards */}
        <div className="space-y-3">
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-[var(--nex-text3)]">Lucro bruto</div>
                <div className="text-[10px] text-[var(--nex-text3)]">Soma de lucros</div>
              </div>
              <div className="text-xl font-bold font-mono">
                R$ {lucroBruto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
          
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-[var(--nex-text3)]">Total depositado</div>
                <div className="text-[10px] text-[var(--nex-text3)]">Volume em entradas</div>
              </div>
              <div className="text-xl font-bold font-mono">
                R$ {totalDepositado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
          
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-[var(--nex-text3)]">Total sacado</div>
                <div className="text-[10px] text-[var(--nex-text3)]">Volume em saidas</div>
              </div>
              <div className="text-xl font-bold font-mono">
                R$ {totalSacado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
          
          <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-[var(--nex-text3)]">Taxa de acerto</div>
                <div className="text-[10px] text-[var(--nex-text3)]">Remessas positivas</div>
              </div>
              <div className="text-xl font-bold font-mono">
                {taxaAcerto}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Inteligencia da operacao */}
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--nex-bg4)] flex items-center justify-center">
                <Activity className="w-4 h-4 text-[var(--nex-text3)]" />
              </div>
              <div>
                <div className="font-semibold">Inteligencia da operacao</div>
                <div className="text-[10px] text-[var(--nex-text3)]">Analise sobre metas fechadas</div>
              </div>
            </div>
            <Badge className="bg-[var(--nex-bg4)] text-[var(--nex-green)] border-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--nex-green)] mr-1.5" />
              AO VIVO
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2">TENDENCIA</div>
              <div className="flex items-center gap-1.5">
                <ChevronUp className="w-4 h-4 text-[var(--nex-green)]" />
                <span className="font-semibold">Subindo</span>
              </div>
            </div>
            
            <div className="bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2">LUCRO FINAL REAL</div>
              <div className="text-lg font-bold text-[var(--nex-green)] font-mono">
                +R$ 33.201,00
              </div>
              <div className="text-[10px] text-[var(--nex-text3)]">
                62 metas · Media: R$ 535,50/meta
              </div>
            </div>
            
            <div className="bg-[var(--nex-bg4)] border border-[var(--border)] rounded-lg p-3">
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2">ALERTA</div>
              <div className="flex items-center gap-1.5 text-[var(--nex-green)]">
                <CheckCircle className="w-4 h-4" />
                <span className="font-semibold">Performance OK</span>
              </div>
            </div>
          </div>
        </div>

        {/* Meta global */}
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--nex-bg4)] flex items-center justify-center">
                <Target className="w-4 h-4 text-[var(--nex-text3)]" />
              </div>
              <div>
                <div className="font-semibold">Meta global</div>
                <div className="text-[10px] text-[var(--nex-text3)]">
                  Objetivo: R$ {metaGlobal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="h-8 text-[var(--nex-text3)]">
              <Edit2 className="w-3.5 h-3.5 mr-1.5" />
              Editar
            </Button>
          </div>

          <div className="text-4xl font-bold mb-2">
            {metaProgress.toFixed(0)}% <span className="text-lg font-normal text-[var(--nex-text3)]">concluido</span>
          </div>
          
          <Progress value={metaProgress} className="h-2 bg-[var(--border)] mb-4" />

          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">ATINGIDO</div>
              <div className="text-lg font-bold font-mono">
                R$ {metaAtingido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">FALTA</div>
              <div className="text-lg font-bold font-mono">
                R$ {metaFalta.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-1">PREVISAO</div>
              <div className="text-lg font-semibold">~9 dias</div>
            </div>
          </div>
        </div>
      </div>

      {/* Leitura + Alertas */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold italic">Leitura da operacao</h3>
            <Badge className="bg-[var(--nex-bg4)] text-[var(--nex-text2)] border-0">
              Desempenho em crescimento
            </Badge>
          </div>
          <ul className="space-y-2 text-sm text-[var(--nex-text2)]">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--nex-text3)]" />
              Operacao estavel em relacao a semana anterior
            </li>
          </ul>
        </div>

        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
          <h3 className="font-bold italic mb-4">Alertas e atencao</h3>
          <div className="flex items-center gap-2 text-sm text-[var(--nex-text2)]">
            <AlertCircle className="w-4 h-4 text-[var(--nex-text3)]" />
            Volume sacado muito proximo do depositado — margem apertada
          </div>
        </div>
      </div>
    </div>
  );
}
