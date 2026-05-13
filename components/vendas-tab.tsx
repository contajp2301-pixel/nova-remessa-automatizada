"use client";

import { useState, useRef, useEffect } from "react";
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
import { Card, CardContent } from "@/components/ui/card";
import type { Venda } from "@/lib/types";
import { postUserActivity } from "@/lib/client-activity";

interface VendasTabProps {
  vendas: Venda[];
  setVendas: React.Dispatch<React.SetStateAction<Venda[]>>;
  totalReinvestido: number;
  creditosBase: number;
  setCreditosBase: React.Dispatch<React.SetStateAction<number>>;
  creditosUsados: number;
  creditosDisponiveis: number;
  disabled?: boolean;
  /** Perfil somente leitura (ex.: visualizador, gerente). */
  readOnly?: boolean;
  /** Chamado ao confirmar alteração dos créditos base. */
  onCreditosSalvos?: (novoValor: number, valorAnterior: number) => void;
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
  disabled = false,
  readOnly = false,
  onCreditosSalvos,
}: VendasTabProps) {
  const bloqueadoEdicao = readOnly || disabled;
  const [editandoCreditos, setEditandoCreditos] = useState(false);
  const [novoCredito, setNovoCredito] = useState(creditosBase.toString());
  const vendaDebounceRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  useEffect(() => {
    setNovoCredito(creditosBase.toString());
  }, [creditosBase]);

  const scheduleVendaAlteracao = (id: number, v: Venda) => {
    if (readOnly || bloqueadoEdicao) return;
    const prev = vendaDebounceRef.current.get(id);
    if (prev) clearTimeout(prev);
    const t = setTimeout(() => {
      vendaDebounceRef.current.delete(id);
      postUserActivity({
        action: "venda_alteracao",
        value: v.valorTotal,
        detail: JSON.stringify({
          vendaId: id,
          cliente: v.nomeCliente,
          status: v.status,
          dataVenda: v.dataVenda,
        }),
      });
    }, 900);
    vendaDebounceRef.current.set(id, t);
  };

  useEffect(() => {
    const m = vendaDebounceRef.current;
    return () => {
      for (const t of m.values()) clearTimeout(t);
      m.clear();
    };
  }, []);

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
    if (!readOnly && !bloqueadoEdicao) {
      postUserActivity({
        action: "nova_venda",
        value: 0,
        detail: JSON.stringify({ vendaId: novaVenda.id, etapa: "nova_linha" }),
      });
    }
  };

  const atualizarVenda = (id: number, campo: keyof Venda, valor: string | number) => {
    const current = vendas.find((v) => v.id === id);
    if (!current) return;
    const next = { ...current, [campo]: valor };
    setVendas(vendas.map((v) => (v.id === id ? next : v)));
    scheduleVendaAlteracao(id, next);
  };

  const removerVenda = (id: number) => {
    if (!readOnly && !bloqueadoEdicao) {
      postUserActivity({
        action: "venda_exclusao",
        detail: JSON.stringify({ vendaId: id }),
      });
    }
    setVendas(vendas.filter((v) => v.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-card/90 via-card/50 to-primary/[0.07] p-6 shadow-xl sm:p-8">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
          Lançamentos
        </p>
        <h1 className="mt-2 text-center text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Controle de vendas
        </h1>
      </div>

      {/* Cards de Resumo */}
      <div className="flex flex-col gap-6 lg:flex-row lg:flex-wrap">
        <div className="min-w-0 w-full flex-1">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-card/60 shadow-xl">
            <div className="grid grid-cols-2 divide-y divide-white/10 sm:grid-cols-3 sm:divide-y-0 xl:grid-cols-7 xl:divide-x xl:divide-y-0 [&>*]:border-white/10 xl:[&>*]:border-y-0">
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
                valueColor="text-rose-400"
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
                valueColor={lucroFinalReal >= 0 ? "text-emerald-400" : "text-rose-400"}
              />
              <SummaryCard 
                label="PORCENTAGEM REINVESTIDA" 
                value={`${porcentagemReinvestida.toFixed(1)}%`}
              />
            </div>
          </div>
        </div>

        <div className="w-full shrink-0 lg:w-80">
          <div className="rounded-2xl border border-teal-500/20 bg-gradient-to-b from-teal-500/10 via-card/80 to-card/60 p-5 shadow-xl ring-1 ring-inset ring-white/5">
          <h3 className="mb-4 text-center text-xs font-semibold uppercase tracking-widest text-teal-200/90">
            Créditos
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">Total de vendas</span>
              <span className="text-sm font-semibold tabular-nums text-foreground">{quantidadeVendas}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">Créditos usados (−10/venda)</span>
              <span className="text-sm font-semibold tabular-nums text-rose-400">−{creditosUsados}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3">
              <span className="text-xs font-medium text-amber-200/90">Créditos base</span>
              {editandoCreditos ? (
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    value={novoCredito}
                    onChange={(e) => setNovoCredito(e.target.value)}
                    className="h-9 w-24 border-white/15 bg-black/30 text-sm text-foreground"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-9 w-9 p-0 text-emerald-400 hover:bg-emerald-500/15 hover:text-emerald-300"
                    onClick={() => {
                      const next = parseInt(novoCredito) || 0;
                      onCreditosSalvos?.(next, creditosBase);
                      setCreditosBase(next);
                      setEditandoCreditos(false);
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-9 w-9 p-0 text-rose-400 hover:bg-rose-500/15"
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
                  <span className="text-sm font-semibold tabular-nums text-foreground">{creditosBase}</span>
                  {!readOnly && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-9 w-9 p-0 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                    onClick={() => {
                      setNovoCredito(creditosBase.toString());
                      setEditandoCreditos(true);
                    }}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  )}
                </div>
              )}
            </div>
            <div className={`flex items-center justify-between rounded-xl border px-4 py-3 ${creditosDisponiveis >= 0 ? "border-emerald-500/30 bg-emerald-500/10" : "border-rose-500/30 bg-rose-500/10"}`}>
              <span className="text-xs font-semibold text-muted-foreground">Disponíveis</span>
              <span className={`text-sm font-bold tabular-nums ${creditosDisponiveis >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {creditosDisponiveis}
              </span>
            </div>
          </div>
        </div>
        </div>
      </div>

      <p className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-center text-sm leading-relaxed text-muted-foreground">
        {readOnly
          ? "Visualização das vendas — edição desativada para o seu perfil."
          : "Preencha cada venda abaixo. O valor na coluna «Valor da venda» alimenta totais, desconto de 30% e lucro em tempo real."}
      </p>

      {/* Tabela de Vendas — desktop */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-card/50 shadow-2xl shadow-black/40">
        <div className="bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-600 px-4 py-4 sm:px-6">
          <h2 className="text-center text-sm font-semibold tracking-wide text-white sm:text-base">
            Lançamento de vendas
          </h2>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <th className="px-2 py-2 text-left w-16">NÚMERO</th>
                <th className="px-2 py-2 text-left">NOME DO CLIENTE / DESCRIÇÃO DA VENDA</th>
                <th className="px-2 py-2 text-left w-36">VALOR TOTAL DA VENDA (R$)</th>
                <th className="px-2 py-2 text-left w-32">DATA DA VENDA</th>
                <th className="px-2 py-2 text-left w-28">STATUS DA VENDA</th>
                <th className="px-2 py-2 text-left w-28">FORMA DE PAGAMENTO</th>
                <th className="px-2 py-2 text-left">OBSERVAÇÕES IMPORTANTES</th>
                <th className="px-2 py-2 text-left w-28">30% DESCONTADO</th>
                {!readOnly && <th className="px-2 py-2 w-12" />}
              </tr>
            </thead>
            <tbody>
              {vendas.map((venda, index) => (
                <tr 
                  key={venda.id} 
                  className={`${index % 2 === 0 ? "bg-transparent" : "bg-white/[0.02]"} text-sm text-foreground border-t border-white/10`}
                >
                  <td className="px-2 py-2 text-center">{index + 1}</td>
                  <td className="px-2 py-2">
                    <Input
                      value={venda.nomeCliente}
                      onChange={(e) => atualizarVenda(venda.id, "nomeCliente", e.target.value)}
                      className="bg-transparent border-[#2d3748] text-white h-9 text-sm"
                      placeholder="Nome do cliente..."
                      disabled={bloqueadoEdicao}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={venda.valorTotal || ""}
                      onChange={(e) => atualizarVenda(venda.id, "valorTotal", parseFloat(e.target.value) || 0)}
                      className="bg-white border-[#2d3748] text-gray-900 h-9 text-sm"
                      placeholder="R$ 0,00"
                      disabled={bloqueadoEdicao}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <Input
                      type="date"
                      value={venda.dataVenda}
                      onChange={(e) => atualizarVenda(venda.id, "dataVenda", e.target.value)}
                      className="bg-transparent border-[#2d3748] text-white h-9 text-sm"
                      disabled={bloqueadoEdicao}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <Select 
                      value={venda.status} 
                      onValueChange={(v) => atualizarVenda(venda.id, "status", v)}
                      disabled={bloqueadoEdicao}
                    >
                      <SelectTrigger className="bg-transparent border-[#2d3748] text-white h-9 text-sm">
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
                      disabled={bloqueadoEdicao}
                    >
                      <SelectTrigger className="bg-transparent border-[#2d3748] text-white h-9 text-sm">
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
                      className="bg-transparent border-[#2d3748] text-white h-9 text-sm"
                      placeholder="Observações..."
                      disabled={bloqueadoEdicao}
                    />
                  </td>
                  <td className="px-2 py-2 text-red-400 font-medium">
                    {formatCurrency(venda.valorTotal * 0.3)}
                  </td>
                  {!readOnly && (
                    <td className="px-2 py-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removerVenda(venda.id)}
                        disabled={bloqueadoEdicao}
                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20 h-9 w-9 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Cards — mobile */}
        <div className="md:hidden p-3 space-y-3">
          {vendas.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-6">Nenhuma venda cadastrada.</p>
          ) : (
            vendas.map((venda, index) => (
              <Card key={venda.id} className="border-white/10 bg-card/80 shadow-lg">
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Venda #{index + 1}</span>
                    <span className="text-red-400 text-sm font-medium">
                      30%: {formatCurrency(venda.valorTotal * 0.3)}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Cliente</label>
                    <Input
                      value={venda.nomeCliente}
                      onChange={(e) => atualizarVenda(venda.id, "nomeCliente", e.target.value)}
                      className="bg-[#1a2332] border-[#2d3748] text-white h-11 text-base"
                      disabled={bloqueadoEdicao}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Valor (R$)</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={venda.valorTotal || ""}
                        onChange={(e) => atualizarVenda(venda.id, "valorTotal", parseFloat(e.target.value) || 0)}
                        className="bg-white border-[#2d3748] text-gray-900 h-11 text-base"
                        disabled={bloqueadoEdicao}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Data</label>
                      <Input
                        type="date"
                        value={venda.dataVenda}
                        onChange={(e) => atualizarVenda(venda.id, "dataVenda", e.target.value)}
                        className="bg-[#1a2332] border-[#2d3748] text-white h-11"
                        disabled={bloqueadoEdicao}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Status</label>
                      <Select value={venda.status} onValueChange={(v) => atualizarVenda(venda.id, "status", v)} disabled={bloqueadoEdicao}>
                        <SelectTrigger className="h-11 bg-[#1a2332] border-[#2d3748] text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pago">Pago</SelectItem>
                          <SelectItem value="Pendente">Pendente</SelectItem>
                          <SelectItem value="Cancelado">Cancelado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Pagamento</label>
                      <Select value={venda.formaPagamento} onValueChange={(v) => atualizarVenda(venda.id, "formaPagamento", v)} disabled={bloqueadoEdicao}>
                        <SelectTrigger className="h-11 bg-[#1a2332] border-[#2d3748] text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PIX">PIX</SelectItem>
                          <SelectItem value="Cartão">Cartão</SelectItem>
                          <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                          <SelectItem value="Boleto">Boleto</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Observações</label>
                    <Input
                      value={venda.observacoes}
                      onChange={(e) => atualizarVenda(venda.id, "observacoes", e.target.value)}
                      className="bg-[#1a2332] border-[#2d3748] text-white h-11"
                      disabled={bloqueadoEdicao}
                    />
                  </div>
                  {!readOnly && (
                    <Button
                      variant="outline"
                      className="w-full h-11 border-red-500/40 text-red-400"
                      disabled={bloqueadoEdicao}
                      onClick={() => removerVenda(venda.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir venda
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 bg-black/20 p-5 sm:flex-row sm:items-center">
          <Button 
            onClick={adicionarVenda} 
            className="h-12 min-h-[48px] w-full rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 px-6 text-base font-semibold text-white shadow-lg shadow-teal-900/30 transition-all duration-200 hover:brightness-110 disabled:opacity-50 sm:w-auto"
            disabled={bloqueadoEdicao}
          >
            <Plus className="h-5 w-5 mr-2" />
            Adicionar Venda
          </Button>
          {disabled && !readOnly && (
            <span className="text-sm text-amber-400">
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
  valueColor = "text-foreground" 
}: { 
  label: string; 
  value: string; 
  subValue?: string;
  valueColor?: string;
}) {
  return (
    <div className="p-4 text-center sm:p-5">
      <p className="mb-2 text-[10px] font-semibold uppercase leading-snug tracking-wide text-muted-foreground sm:text-[11px]">
        {label}
      </p>
      <p className={`text-base font-semibold tabular-nums sm:text-lg ${valueColor}`}>{value}</p>
      {subValue && <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{subValue}</p>}
    </div>
  );
}
