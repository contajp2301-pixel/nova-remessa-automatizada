'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, DollarSign } from 'lucide-react';

interface Custo {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  categoria: string;
}

export function CustosPage() {
  const [custos] = useState<Custo[]>([]);
  
  const custoDoDia = 0;
  const lucroBruto = 12002.00;
  const custosTotal = 0;
  const lucroLiquido = lucroBruto - custosTotal;
  const custoDoMes = 0;

  return (
    <div className="p-6 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight italic">Custos</h1>
          <p className="text-sm text-[var(--nex-text3)] mt-1">
            Proxy, SMS, bot, VPS e outros gastos operacionais
          </p>
        </div>
        <Button className="bg-[var(--nex-red)] hover:bg-[var(--nex-red)]/90 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Adicionar custo
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2">CUSTO DO DIA</div>
          <div className="text-3xl font-bold text-[var(--nex-red)] font-mono">
            R$ {custoDoDia.toFixed(2).replace('.', ',')}
          </div>
          <div className="text-xs text-[var(--nex-text3)] mt-2">
            0.0% do lucro de hoje
          </div>
        </div>
        
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2">LUCRO VS CUSTO (HOJE)</div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--nex-text3)]">Lucro bruto</span>
              <span className="font-mono">R$ {lucroBruto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--nex-text3)]">Custos</span>
              <span className="font-mono text-[var(--nex-red)]">- R$ {custosTotal.toFixed(2).replace('.', ',')}</span>
            </div>
            <div className="border-t border-[var(--border)] pt-2 flex items-center justify-between">
              <span className="text-sm font-semibold">Lucro liquido</span>
              <span className="font-mono font-bold">R$ {lucroLiquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
        
        <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-5">
          <div className="text-[10px] text-[var(--nex-text3)] uppercase tracking-wider mb-2">CUSTO DO MES</div>
          <div className="text-3xl font-bold font-mono">
            R$ {custoDoMes.toFixed(2).replace('.', ',')}
          </div>
          <div className="text-xs text-[var(--nex-text3)] mt-2">
            Media de R$ 0.00/dia
          </div>
        </div>
      </div>

      {/* Historico de Custos */}
      <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl p-6">
        <h3 className="font-semibold mb-6">Historico de custos</h3>
        
        {custos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--nex-bg4)] flex items-center justify-center mb-4">
              <DollarSign className="w-8 h-8 text-[var(--nex-text3)]" />
            </div>
            <p className="text-[var(--nex-text2)] mb-6">
              Adicione seu primeiro custo e entenda para onde seu dinheiro esta indo
            </p>
            <Button className="bg-[var(--nex-red)] hover:bg-[var(--nex-red)]/90 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar custo
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {custos.map((custo) => (
              <div 
                key={custo.id}
                className="flex items-center justify-between p-3 bg-[var(--nex-bg4)] rounded-lg"
              >
                <div>
                  <div className="font-semibold">{custo.descricao}</div>
                  <div className="text-xs text-[var(--nex-text3)]">{custo.categoria} · {custo.data}</div>
                </div>
                <div className="font-mono text-[var(--nex-red)]">
                  -R$ {custo.valor.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
