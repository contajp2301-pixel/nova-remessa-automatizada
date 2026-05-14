'use client';

import { useState } from 'react';
import { X, Zap, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore } from '@/lib/store';
import { casas } from '@/lib/types';

interface NovaMetaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const redes = ['Selecione a rede', 'VOY', 'WE', 'W1', 'BASSIN', 'BLAZE', 'BET365', 'BETANO', 'SPORTINGBET'];
const quantidadeRapida = [20, 30, 50, 60];

export function NovaMetaModal({ isOpen, onClose }: NovaMetaModalProps) {
  // Todos os hooks DEVEM estar antes de qualquer return condicional
  const addMeta = useStore((state) => state.addMeta);
  const createRemessaFromMeta = useStore((state) => state.createRemessaFromMeta);
  
  const [plataforma, setPlataforma] = useState('');
  const [rede, setRede] = useState('Selecione a rede');
  const [titulo, setTitulo] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [qtdContas, setQtdContas] = useState('10');
  const [isRedeOpen, setIsRedeOpen] = useState(false);

  // Return condicional DEPOIS de todos os hooks
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!plataforma.trim() || rede === 'Selecione a rede' || !titulo.trim()) return;

    // Cria a meta e abre o modal de remessa automaticamente
    createRemessaFromMeta({
      plataforma: plataforma.trim(),
      rede: rede,
      titulo: titulo.trim(),
      qtdContas: parseInt(qtdContas) || 10,
    });

    // Reset form
    setPlataforma('');
    setRede('Selecione a rede');
    setTitulo('');
    setObservacoes('');
    setQtdContas('10');
    
    onClose();
  };

  const handleSelectQtd = (qty: number) => {
    setQtdContas(qty.toString());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-[#151518] border border-[rgba(255,255,255,0.08)] rounded-2xl w-full max-w-[520px] mx-4 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Modo Operacao</h2>
              <p className="text-sm text-[#6b6b7a] mt-1">Configure sua nova meta e inicie a operacao</p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[rgba(255,255,255,0.05)] flex items-center justify-center text-[#6b6b7a] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-5">
          {/* Plataforma e Rede */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#6b6b7a] uppercase tracking-wider mb-2">
                Plataforma <span className="text-[#e53e3e]">*</span>
              </label>
              <Input
                value={plataforma}
                onChange={(e) => setPlataforma(e.target.value)}
                placeholder="Nome da plataforma"
                className="bg-[#1a1a1f] border-[rgba(255,255,255,0.08)] text-white placeholder:text-[#4a4a5a] h-11 rounded-lg focus:ring-1 focus:ring-[#e53e3e]/50 focus:border-[#e53e3e]/50"
                required
              />
            </div>
            <div className="relative">
              <label className="block text-[11px] font-semibold text-[#6b6b7a] uppercase tracking-wider mb-2">
                Rede <span className="text-[#e53e3e]">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsRedeOpen(!isRedeOpen)}
                className="w-full h-11 px-4 bg-[#1a1a1f] border border-[rgba(255,255,255,0.08)] rounded-lg flex items-center justify-between text-left hover:border-[rgba(255,255,255,0.15)] transition-colors"
              >
                <span className={rede === 'Selecione a rede' ? 'text-[#4a4a5a]' : 'text-white'}>
                  {rede}
                </span>
                <ChevronDown className={`w-4 h-4 text-[#6b6b7a] transition-transform ${isRedeOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {isRedeOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a1f] border border-[rgba(255,255,255,0.08)] rounded-lg shadow-xl z-10 max-h-48 overflow-y-auto">
                  {redes.slice(1).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRede(r);
                        setIsRedeOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-[#9898a6] hover:text-white hover:bg-[rgba(255,255,255,0.05)] transition-colors"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Titulo, Observacoes, Qtd Contas */}
          <div className="grid grid-cols-[1fr_1fr_100px] gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#6b6b7a] uppercase tracking-wider mb-2">
                Titulo <span className="text-[#e53e3e]">*</span>
              </label>
              <Input
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Meta Abril — V"
                className="bg-[#1a1a1f] border-[rgba(255,255,255,0.08)] text-white placeholder:text-[#4a4a5a] h-11 rounded-lg focus:ring-1 focus:ring-[#e53e3e]/50 focus:border-[#e53e3e]/50"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6b6b7a] uppercase tracking-wider mb-2">
                Observacoes
              </label>
              <Input
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Detalhes opcionais"
                className="bg-[#1a1a1f] border-[rgba(255,255,255,0.08)] text-white placeholder:text-[#4a4a5a] h-11 rounded-lg focus:ring-1 focus:ring-[#e53e3e]/50 focus:border-[#e53e3e]/50"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6b6b7a] uppercase tracking-wider mb-2">
                Qtd. Contas
              </label>
              <Input
                type="number"
                value={qtdContas}
                onChange={(e) => setQtdContas(e.target.value)}
                placeholder="10"
                min="1"
                className="bg-[#1a1a1f] border-[rgba(255,255,255,0.08)] text-white placeholder:text-[#4a4a5a] h-11 rounded-lg font-mono text-center focus:ring-1 focus:ring-[#e53e3e]/50 focus:border-[#e53e3e]/50"
              />
            </div>
          </div>

          {/* Selecao Rapida */}
          <div>
            <label className="block text-[11px] font-semibold text-[#6b6b7a] uppercase tracking-wider mb-3">
              Selecao Rapida
            </label>
            <div className="grid grid-cols-4 gap-3">
              {quantidadeRapida.map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => handleSelectQtd(qty)}
                  className={`
                    h-10 rounded-lg text-sm font-semibold transition-all border
                    ${parseInt(qtdContas) === qty 
                      ? 'bg-[rgba(255,255,255,0.1)] border-[rgba(255,255,255,0.2)] text-white' 
                      : 'bg-[#1a1a1f] border-[rgba(255,255,255,0.08)] text-[#6b6b7a] hover:text-white hover:border-[rgba(255,255,255,0.15)]'}
                  `}
                >
                  {qty}
                </button>
              ))}
            </div>
          </div>

          {/* Boas Praticas */}
          <div className="bg-[#1a1a1f] border border-[rgba(255,255,255,0.08)] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded-full bg-[rgba(255,255,255,0.05)] flex items-center justify-center">
                <span className="text-[10px]">?</span>
              </div>
              <span className="text-sm font-semibold text-white">Boas praticas</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#38d9a9]" />
                <span className="text-sm">
                  <span className="text-[#38d9a9] font-semibold">Lucro ou ate R$ 5/conta</span>
                  <span className="text-[#6b6b7a]"> — Bom resultado</span>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#f6ad55]" />
                <span className="text-sm">
                  <span className="text-[#f6ad55] font-semibold">De R$ 5 a R$ 10/conta</span>
                  <span className="text-[#6b6b7a]"> — Normal de acontecer</span>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#ed8936]" />
                <span className="text-sm">
                  <span className="text-[#ed8936] font-semibold">De R$ 10 a R$ 14/conta</span>
                  <span className="text-[#6b6b7a]"> — Comeca a comprometer</span>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#e53e3e]" />
                <span className="text-sm">
                  <span className="text-[#e53e3e] font-semibold">Acima de R$ 14/conta</span>
                  <span className="text-[#6b6b7a]"> — Resultado ruim, atencao</span>
                </span>
              </div>
            </div>
          </div>

          {/* Botao Iniciar */}
          <Button
            type="submit"
            className="w-full h-12 bg-[#8b2525] hover:bg-[#a52d2d] text-white font-semibold rounded-xl transition-colors"
            disabled={!plataforma.trim() || rede === 'Selecione a rede' || !titulo.trim()}
          >
            <Zap className="w-4 h-4 mr-2" />
            Iniciar operacao
          </Button>
        </form>
      </div>
    </div>
  );
}
