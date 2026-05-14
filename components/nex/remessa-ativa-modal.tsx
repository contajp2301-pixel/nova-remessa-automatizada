'use client';

import { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export function RemessaAtivaModal() {
  const { 
    remessaAtiva, 
    showRemessaModal, 
    setShowRemessaModal, 
    updateRemessaAtiva, 
    encerrarRemessaAtiva,
    cancelRemessaAtiva 
  } = useStore();

  const [deposito, setDeposito] = useState('');
  const [saque, setSaque] = useState('');
  const [bau, setBau] = useState('');
  const [coop, setCoop] = useState('');
  const [descricao, setDescricao] = useState('');

  // Reset form quando remessa muda
  useEffect(() => {
    if (remessaAtiva) {
      setDeposito(remessaAtiva.deposito > 0 ? remessaAtiva.deposito.toString() : '');
      setSaque(remessaAtiva.saque > 0 ? remessaAtiva.saque.toString() : '');
      setBau(remessaAtiva.bau > 0 ? remessaAtiva.bau.toString() : '');
      setCoop('');
      setDescricao(remessaAtiva.notas);
    }
  }, [remessaAtiva?.remessaNum]);

  if (!showRemessaModal || !remessaAtiva) return null;

  const depVal = parseFloat(deposito) || 0;
  const saqVal = parseFloat(saque) || 0;
  const bauVal = parseFloat(bau) || 0;
  const coopVal = parseFloat(coop) || 0;
  const lucro = saqVal + bauVal + coopVal - depVal;

  const handleEncerrar = () => {
    if (depVal === 0 && saqVal === 0) return;

    updateRemessaAtiva({
      deposito: depVal,
      saque: saqVal,
      bau: bauVal,
      notas: descricao,
    });

    encerrarRemessaAtiva();

    // Reset form para nova remessa
    setDeposito('');
    setSaque('');
    setBau('');
    setCoop('');
    setDescricao('');
  };

  const handleClose = () => {
    setShowRemessaModal(false);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="relative bg-[#0d1117] border border-[#1e2736] rounded-xl w-full max-w-[900px] mx-4 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1e2736]">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold text-white">Nova Operacao</h2>
                <span className="px-2.5 py-1 rounded-md bg-[#1a2332] text-[#8b949e] text-xs font-medium">
                  Remessa #{remessaAtiva.remessaNum}
                </span>
              </div>
              <p className="text-sm text-[#8b949e] mt-1">
                {remessaAtiva.titulo} - {remessaAtiva.plataforma} - {remessaAtiva.rede}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleClose}
                className="w-8 h-8 rounded-lg bg-[#1a2332] flex items-center justify-center text-[#8b949e] hover:text-white hover:bg-[#252d3a] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Input Fields Row */}
          <div className="bg-[#151b23] border border-[#1e2736] rounded-lg p-5">
            <div className="grid grid-cols-5 gap-4">
              {/* Deposito */}
              <div className="space-y-2">
                <label className="text-[#f97316] text-sm font-medium">
                  Deposito (R$)
                </label>
                <Input
                  type="number"
                  value={deposito}
                  onChange={(e) => setDeposito(e.target.value)}
                  placeholder="0,00"
                  className="bg-[#0d1117] border-[#1e2736] text-white placeholder:text-[#4a5568] h-11 rounded-lg font-mono focus:ring-1 focus:ring-[#f97316]/50 focus:border-[#f97316]/50"
                />
              </div>

              {/* Saque */}
              <div className="space-y-2">
                <label className="text-[#22c55e] text-sm font-medium">
                  Saque (R$)
                </label>
                <Input
                  type="number"
                  value={saque}
                  onChange={(e) => setSaque(e.target.value)}
                  placeholder="0,00"
                  className="bg-[#0d1117] border-[#1e2736] text-white placeholder:text-[#4a5568] h-11 rounded-lg font-mono focus:ring-1 focus:ring-[#22c55e]/50 focus:border-[#22c55e]/50"
                />
              </div>

              {/* Bau */}
              <div className="space-y-2">
                <label className="text-[#06b6d4] text-sm font-medium">
                  Bau (R$)
                </label>
                <Input
                  type="number"
                  value={bau}
                  onChange={(e) => setBau(e.target.value)}
                  placeholder="0,00"
                  className="bg-[#0d1117] border-[#1e2736] text-white placeholder:text-[#4a5568] h-11 rounded-lg font-mono focus:ring-1 focus:ring-[#06b6d4]/50 focus:border-[#06b6d4]/50"
                />
              </div>

              {/* Coop */}
              <div className="space-y-2">
                <label className="text-[#a855f7] text-sm font-medium">
                  Coop (R$)
                </label>
                <Input
                  type="number"
                  value={coop}
                  onChange={(e) => setCoop(e.target.value)}
                  placeholder="0,00"
                  className="bg-[#0d1117] border-[#1e2736] text-white placeholder:text-[#4a5568] h-11 rounded-lg font-mono focus:ring-1 focus:ring-[#a855f7]/50 focus:border-[#a855f7]/50"
                />
              </div>

              {/* Descricao */}
              <div className="space-y-2">
                <label className="text-[#8b949e] text-sm font-medium">
                  Descricao
                </label>
                <div className="flex gap-2">
                  <Input
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    placeholder="Opcional..."
                    className="bg-[#0d1117] border-[#1e2736] text-white placeholder:text-[#4a5568] h-11 rounded-lg focus:ring-1 focus:ring-[#8b949e]/50 focus:border-[#8b949e]/50"
                  />
                  <button className="w-11 h-11 rounded-lg bg-[#0d1117] border border-[#1e2736] flex items-center justify-center text-[#4a5568] hover:text-[#8b949e] transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Adicionar Linha */}
            <div className="mt-4 pt-4 border-t border-dashed border-[#1e2736] flex justify-center">
              <button className="flex items-center gap-2 text-[#8b949e] hover:text-white transition-colors text-sm">
                <Plus className="w-4 h-4" />
                Adicionar Linha
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-5 gap-4">
            {/* Total Depositos */}
            <div className="bg-[#151b23] border border-[#1e2736] rounded-lg p-4">
              <p className="text-[#8b949e] text-xs mb-1">Total Depositos</p>
              <p className="text-[#f97316] text-xl font-semibold font-mono">
                R$ {formatCurrency(depVal)}
              </p>
            </div>

            {/* Total Saques */}
            <div className="bg-[#151b23] border border-[#1e2736] rounded-lg p-4">
              <p className="text-[#8b949e] text-xs mb-1">Total Saques</p>
              <p className="text-[#22c55e] text-xl font-semibold font-mono">
                R$ {formatCurrency(saqVal)}
              </p>
            </div>

            {/* Total Bau */}
            <div className="bg-[#151b23] border border-[#1e2736] rounded-lg p-4">
              <p className="text-[#8b949e] text-xs mb-1">Total Bau</p>
              <p className="text-[#06b6d4] text-xl font-semibold font-mono">
                R$ {formatCurrency(bauVal)}
              </p>
            </div>

            {/* Total Coop */}
            <div className="bg-[#151b23] border border-[#1e2736] rounded-lg p-4">
              <p className="text-[#8b949e] text-xs mb-1">Total Coop</p>
              <p className="text-[#a855f7] text-xl font-semibold font-mono">
                R$ {formatCurrency(coopVal)}
              </p>
            </div>

            {/* Lucro */}
            <div className="bg-[#151b23] border border-[#1e2736] rounded-lg p-4">
              <p className="text-[#8b949e] text-xs mb-1">Lucro</p>
              <p className={cn(
                "text-xl font-semibold font-mono",
                lucro >= 0 ? "text-[#22c55e]" : "text-[#ef4444]"
              )}>
                R$ {formatCurrency(lucro)}
              </p>
            </div>
          </div>

          {/* Formula info */}
          <div className="flex items-center gap-2 text-[#8b949e] text-sm">
            <Info className="w-4 h-4" />
            <span>Formula: Saque + Bau + Coop - Deposito</span>
          </div>

          {/* Botoes */}
          <div className="flex justify-between items-center pt-2">
            <Button
              onClick={cancelRemessaAtiva}
              variant="ghost"
              className="text-[#8b949e] hover:text-white hover:bg-[#1a2332]"
            >
              Cancelar operacao
            </Button>
            <Button
              onClick={handleEncerrar}
              disabled={!deposito && !saque}
              className="bg-[#14b8a6] hover:bg-[#0d9488] text-[#0d1117] font-semibold px-6 h-10 rounded-lg transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Operacoes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
