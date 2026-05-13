"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Reinvestimento } from "@/lib/types";

interface ReinvestimentosTabProps {
  reinvestimentos: Reinvestimento[];
  setReinvestimentos: React.Dispatch<React.SetStateAction<Reinvestimento[]>>;
  disabled?: boolean;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function ReinvestimentosTab({ reinvestimentos, setReinvestimentos, disabled = false }: ReinvestimentosTabProps) {
  // Cálculos automáticos
  const totalReinvestido = reinvestimentos.reduce((acc, r) => acc + r.valor, 0);
  const quantidadeReinvestimentos = reinvestimentos.length;
  const mediaReinvestida = quantidadeReinvestimentos > 0 
    ? totalReinvestido / quantidadeReinvestimentos 
    : 0;

  const adicionarReinvestimento = () => {
    const novoReinvestimento: Reinvestimento = {
      id: Date.now(),
      descricao: "",
      valor: 0,
      data: new Date().toISOString().split("T")[0],
      observacoes: "",
      usuarioId: "",
      usuarioNome: "",
    };
    setReinvestimentos([...reinvestimentos, novoReinvestimento]);
  };

  const atualizarReinvestimento = (id: number, campo: keyof Reinvestimento, valor: string | number) => {
    setReinvestimentos(
      reinvestimentos.map((r) =>
        r.id === id ? { ...r, [campo]: valor } : r
      )
    );
  };

  const removerReinvestimento = (id: number) => {
    setReinvestimentos(reinvestimentos.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#1a2332] py-3 px-6 rounded-t-lg">
        <h1 className="text-xl font-bold text-white text-center tracking-wide">
          CONTROLE DE REINVESTIMENTOS
        </h1>
      </div>

      {/* Cards de Resumo */}
      <div className="bg-[#1a2332] rounded-lg overflow-hidden">
        <div className="grid grid-cols-3 divide-x divide-[#2d3748]">
          <div className="p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
              TOTAL REINVESTIDO
            </p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(totalReinvestido)}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
              QTD. REINVESTIMENTOS
            </p>
            <p className="text-2xl font-bold text-white">
              {quantidadeReinvestimentos}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
              MÉDIA REINVESTIDA
            </p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(mediaReinvestida)}
            </p>
          </div>
        </div>
      </div>

      {/* Instrução */}
      <p className="text-center text-red-400 text-sm">
        {"REGISTRE AQUI TODOS OS VALORES REINVESTIDOS • O LUCRO FINAL SERÁ CALCULADO AUTOMATICAMENTE"}
      </p>

      {/* Tabela de Reinvestimentos */}
      <div className="bg-[#1a2332] rounded-lg overflow-hidden">
        <div className="bg-[#0ea5a5] py-2 px-4">
          <h2 className="text-white text-center font-semibold text-sm">
            REGISTRE AQUI CADA VALOR REINVESTIDO
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#1e293b] text-white text-xs">
                <th className="px-3 py-2 text-left w-16">Nº</th>
                <th className="px-3 py-2 text-left">Descrição</th>
                <th className="px-3 py-2 text-left w-40">Valor Reinvestido</th>
                <th className="px-3 py-2 text-left w-36">Data</th>
                <th className="px-3 py-2 text-left">Observações</th>
                <th className="px-3 py-2 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {reinvestimentos.map((reinvestimento, index) => (
                <tr 
                  key={reinvestimento.id} 
                  className={`${index % 2 === 0 ? "bg-[#0f1419]" : "bg-[#1a2332]"} text-white text-sm border-t border-[#2d3748]`}
                >
                  <td className="px-3 py-2 text-center">{index + 1}</td>
                  <td className="px-3 py-2">
                    <Input
                      value={reinvestimento.descricao}
                      onChange={(e) => atualizarReinvestimento(reinvestimento.id, "descricao", e.target.value)}
                      className="bg-transparent border-[#2d3748] text-white h-8 text-sm"
                      placeholder="Descrição do reinvestimento..."
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={reinvestimento.valor || ""}
                      onChange={(e) => atualizarReinvestimento(reinvestimento.id, "valor", parseFloat(e.target.value) || 0)}
                      className="bg-white border-[#2d3748] text-gray-900 h-8 text-sm"
                      placeholder="R$ 0,00"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="date"
                      value={reinvestimento.data}
                      onChange={(e) => atualizarReinvestimento(reinvestimento.id, "data", e.target.value)}
                      className="bg-transparent border-[#2d3748] text-white h-8 text-sm"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      value={reinvestimento.observacoes}
                      onChange={(e) => atualizarReinvestimento(reinvestimento.id, "observacoes", e.target.value)}
                      className="bg-transparent border-[#2d3748] text-white h-8 text-sm"
                      placeholder="Observações..."
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removerReinvestimento(reinvestimento.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-900/20 h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-[#2d3748]">
          <Button 
            onClick={adicionarReinvestimento} 
            className="bg-[#0ea5a5] hover:bg-[#0d9494] text-white disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={disabled}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Reinvestimento
          </Button>
          {disabled && (
            <span className="ml-3 text-sm text-amber-400">
              Inicie as operações para adicionar reinvestimentos
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
