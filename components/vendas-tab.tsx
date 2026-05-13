"use client";

import { useState } from "react";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Venda } from "@/lib/types";

interface VendasTabProps {
  vendas: Venda[];
  setVendas: React.Dispatch<React.SetStateAction<Venda[]>>;
  totalReinvestido: number;
  creditosBase: number;
  setCreditosBase: React.Dispatch<React.SetStateAction<number>>;
  creditosUsados: number;
  creditosDisponiveis: number;
  disabled?: boolean;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function VendasTab({ 
  vendas, 
  setVendas, 
  totalReinvestido,
  creditosBase,
  setCreditosBase,
  creditosUsados,
  creditosDisponiveis,
  disabled = false
}: VendasTabProps) {
  const [editandoCreditos, setEditandoCreditos] = useState(false);
  const [novoCredito, setNovoCredito] = useState(creditosBase.toString());

  // Cálculos automáticos
  const quantidadeVendas = vendas.length;
  const valorTotalVendido = vendas.reduce((acc, v) => acc + v.valorTotal, 0);
  const valorDescontado = valorTotalVendido * 0.3;
  const valorFinalAposDesconto = valorTotalVendido * 0.7;
  const lucroFinalReal = valorFinalAposDesconto - totalReinvestido;
  const porcentagemReinvestida = valorFinalAposDesconto > 0 
    ? (totalReinvestido / valorFinalAposDesconto) * 100 
    : 0;

  const adicionarVenda = () => {
    const novaVenda: Venda = {
      id: Date.now(),
      nomeCliente: "",
      valorTotal: 0,
      dataVenda: new Date().toISOString().split("T")[0],
      status: "Pendente",
      formaPagamento: "PIX",
      observacoes: "",
      usuarioId: "",
      usuarioNome: "",
    };
    setVendas([...vendas, novaVenda]);
  };

  const atualizarVenda = (id: number, campo: keyof Venda, valor: string | number) => {
    setVendas(
      vendas.map((v) =>
        v.id === id ? { ...v, [campo]: valor } : v
      )
    );
  };

  const removerVenda = (id: number) => {
    setVendas(vendas.filter((v) => v.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#1a2332] py-3 px-6 rounded-t-lg">
        <h1 className="text-xl font-bold text-white text-center tracking-wide">
          CONTROLE PROFISSIONAL DE VENDAS
        </h1>
      </div>

      {/* Cards de Resumo */}
      <div className="flex gap-4 flex-wrap">
        <div className="flex-1 min-w-[140px]">
          <div className="bg-[#1a2332] rounded-lg overflow-hidden">
            <div className="grid grid-cols-7 divide-x divide-[#2d3748]">
              <SummaryCard 
                label="QUANTIDADE E TOTAL DE VENDAS" 
                value={quantidadeVendas.toString()}
                subValue={formatCurrency(valorTotalVendido)}
              />
              <SummaryCard 
                label="VALOR TOTAL VENDIDO" 
                value={formatCurrency(valorTotalVendido)}
              />
              <SummaryCard 
                label="VALOR DESCONTADO (30%)" 
                value={formatCurrency(valorDescontado)}
                valueColor="text-red-400"
              />
              <SummaryCard 
                label="VALOR FINAL APÓS DESCONTO" 
                value={formatCurrency(valorFinalAposDesconto)}
              />
              <SummaryCard 
                label="TOTAL REINVESTIDO" 
                value={formatCurrency(totalReinvestido)}
              />
              <SummaryCard 
                label="LUCRO FINAL REAL" 
                value={formatCurrency(lucroFinalReal)}
                valueColor={lucroFinalReal >= 0 ? "text-green-400" : "text-red-400"}
              />
              <SummaryCard 
                label="PORCENTAGEM REINVESTIDA" 
                value={`${porcentagemReinvestida.toFixed(1)}%`}
              />
            </div>
          </div>
        </div>

        {/* Mini painel Controle de Créditos */}
        <div className="w-72 bg-[#f5f5dc] rounded-lg p-3">
          <h3 className="text-sm font-bold text-gray-800 text-center mb-2">
            CONTROLE DE CRÉDITOS
          </h3>
          <div className="space-y-1">
            <div className="flex justify-between items-center bg-[#87ceeb] px-3 py-1.5 rounded">
              <span className="text-xs text-gray-800">TOTAL DE VENDAS</span>
              <span className="text-sm font-bold text-gray-800">{quantidadeVendas}</span>
            </div>
            <div className="flex justify-between items-center bg-[#87ceeb] px-3 py-1.5 rounded">
              <span className="text-xs text-gray-800">CRÉDITOS USADOS (-10/venda)</span>
              <span className="text-sm font-bold text-red-600">-{creditosUsados}</span>
            </div>
            <div className="flex justify-between items-center bg-[#f0e68c] px-3 py-1.5 rounded">
              <span className="text-xs text-gray-800">CRÉDITOS BASE</span>
              {editandoCreditos ? (
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    value={novoCredito}
                    onChange={(e) => setNovoCredito(e.target.value)}
                    className="w-20 h-6 text-sm text-gray-800 bg-white border-gray-400"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 text-green-600 hover:text-green-700 hover:bg-green-100"
                    onClick={() => {
                      setCreditosBase(parseInt(novoCredito) || 0);
                      setEditandoCreditos(false);
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-100"
                    onClick={() => {
                      setNovoCredito(creditosBase.toString());
                      setEditandoCreditos(false);
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span className="text-sm font-bold text-gray-800">{creditosBase}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 text-gray-600 hover:text-gray-800 hover:bg-gray-200"
                    onClick={() => {
                      setNovoCredito(creditosBase.toString());
                      setEditandoCreditos(true);
                    }}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
            <div className={`flex justify-between items-center px-3 py-1.5 rounded ${creditosDisponiveis >= 0 ? "bg-green-200" : "bg-red-200"}`}>
              <span className="text-xs text-gray-800 font-semibold">CRÉDITOS DISPONÍVEIS</span>
              <span className={`text-sm font-bold ${creditosDisponiveis >= 0 ? "text-green-700" : "text-red-700"}`}>
                {creditosDisponiveis}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Instrução */}
      <p className="text-center text-red-400 text-sm">
        {"PREENCHA ABAIXO CADA VENDA REALIZADA • DIGITE O VALOR DA VENDA NA COLUNA 'VALOR DA VENDA' • O CONTADOR DE VENDAS, TOTAL VENDIDO, DESCONTO DE 30% E LUCRO SERÃO ATUALIZADOS AUTOMATICAMENTE"}
      </p>

      {/* Tabela de Vendas */}
      <div className="bg-[#1a2332] rounded-lg overflow-hidden">
        <div className="bg-[#0ea5a5] py-2 px-4">
          <h2 className="text-white text-center font-semibold text-sm">
            LANÇAMENTO DE VENDAS
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#1e293b] text-white text-xs">
                <th className="px-2 py-2 text-left w-16">NÚMERO</th>
                <th className="px-2 py-2 text-left">NOME DO CLIENTE / DESCRIÇÃO DA VENDA</th>
                <th className="px-2 py-2 text-left w-36">VALOR TOTAL DA VENDA (R$)</th>
                <th className="px-2 py-2 text-left w-32">DATA DA VENDA</th>
                <th className="px-2 py-2 text-left w-28">STATUS DA VENDA</th>
                <th className="px-2 py-2 text-left w-28">FORMA DE PAGAMENTO</th>
                <th className="px-2 py-2 text-left">OBSERVAÇÕES IMPORTANTES</th>
                <th className="px-2 py-2 text-left w-28">30% DESCONTADO</th>
                <th className="px-2 py-2 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {vendas.map((venda, index) => (
                <tr 
                  key={venda.id} 
                  className={`${index % 2 === 0 ? "bg-[#0f1419]" : "bg-[#1a2332]"} text-white text-sm border-t border-[#2d3748]`}
                >
                  <td className="px-2 py-2 text-center">{index + 1}</td>
                  <td className="px-2 py-2">
                    <Input
                      value={venda.nomeCliente}
                      onChange={(e) => atualizarVenda(venda.id, "nomeCliente", e.target.value)}
                      className="bg-transparent border-[#2d3748] text-white h-8 text-sm"
                      placeholder="Nome do cliente..."
                    />
                  </td>
                  <td className="px-2 py-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={venda.valorTotal || ""}
                      onChange={(e) => atualizarVenda(venda.id, "valorTotal", parseFloat(e.target.value) || 0)}
                      className="bg-white border-[#2d3748] text-gray-900 h-8 text-sm"
                      placeholder="R$ 0,00"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <Input
                      type="date"
                      value={venda.dataVenda}
                      onChange={(e) => atualizarVenda(venda.id, "dataVenda", e.target.value)}
                      className="bg-transparent border-[#2d3748] text-white h-8 text-sm"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <Select 
                      value={venda.status} 
                      onValueChange={(v) => atualizarVenda(venda.id, "status", v)}
                    >
                      <SelectTrigger className="bg-transparent border-[#2d3748] text-white h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pago">Pago</SelectItem>
                        <SelectItem value="Pendente">Pendente</SelectItem>
                        <SelectItem value="Cancelado">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-2 py-2">
                    <Select 
                      value={venda.formaPagamento} 
                      onValueChange={(v) => atualizarVenda(venda.id, "formaPagamento", v)}
                    >
                      <SelectTrigger className="bg-transparent border-[#2d3748] text-white h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PIX">PIX</SelectItem>
                        <SelectItem value="Cartão">Cartão</SelectItem>
                        <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                        <SelectItem value="Boleto">Boleto</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-2 py-2">
                    <Input
                      value={venda.observacoes}
                      onChange={(e) => atualizarVenda(venda.id, "observacoes", e.target.value)}
                      className="bg-transparent border-[#2d3748] text-white h-8 text-sm"
                      placeholder="Observações..."
                    />
                  </td>
                  <td className="px-2 py-2 text-red-400 font-medium">
                    {formatCurrency(venda.valorTotal * 0.3)}
                  </td>
                  <td className="px-2 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removerVenda(venda.id)}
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
            onClick={adicionarVenda} 
            className="bg-[#0ea5a5] hover:bg-[#0d9494] text-white disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={disabled}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Venda
          </Button>
          {disabled && (
            <span className="ml-3 text-sm text-amber-400">
              Inicie as operações para adicionar vendas
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ 
  label, 
  value, 
  subValue,
  valueColor = "text-white" 
}: { 
  label: string; 
  value: string; 
  subValue?: string;
  valueColor?: string;
}) {
  return (
    <div className="p-3 text-center">
      <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-1 leading-tight">
        {label}
      </p>
      <p className={`text-lg font-bold ${valueColor}`}>{value}</p>
      {subValue && <p className="text-sm text-gray-400">{subValue}</p>}
    </div>
  );
}
