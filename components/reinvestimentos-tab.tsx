"use client";

import { useRef, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { Reinvestimento } from "@/lib/types";
import { postUserActivity } from "@/lib/client-activity";

interface ReinvestimentosTabProps {
  reinvestimentos: Reinvestimento[];
  setReinvestimentos: React.Dispatch<React.SetStateAction<Reinvestimento[]>>;
  disabled?: boolean;
  readOnly?: boolean;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function ReinvestimentosTab({
  reinvestimentos,
  setReinvestimentos,
  disabled = false,
  readOnly = false,
}: ReinvestimentosTabProps) {
  const bloqueadoEdicao = readOnly || disabled;
  const reinvDebounceRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  useEffect(() => {
    const m = reinvDebounceRef.current;
    return () => {
      for (const t of m.values()) clearTimeout(t);
      m.clear();
    };
  }, []);

  const scheduleReinvAlteracao = (id: number, r: Reinvestimento) => {
    if (readOnly || bloqueadoEdicao) return;
    const prev = reinvDebounceRef.current.get(id);
    if (prev) clearTimeout(prev);
    const t = setTimeout(() => {
      reinvDebounceRef.current.delete(id);
      postUserActivity({
        action: "reinvestimento_alteracao",
        value: r.valor,
        detail: JSON.stringify({
          reinvestimentoId: id,
          descricao: r.descricao,
          data: r.data,
        }),
      });
    }, 900);
    reinvDebounceRef.current.set(id, t);
  };

  const totalReinvestido = reinvestimentos.reduce((acc, r) => acc + r.valor, 0);
  const quantidadeReinvestimentos = reinvestimentos.length;
  const mediaReinvestida =
    quantidadeReinvestimentos > 0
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
    if (!readOnly && !bloqueadoEdicao) {
      postUserActivity({
        action: "novo_reinvestimento",
        value: 0,
        detail: JSON.stringify({
          reinvestimentoId: novoReinvestimento.id,
          etapa: "nova_linha",
        }),
      });
    }
  };

  const atualizarReinvestimento = (
    id: number,
    campo: keyof Reinvestimento,
    valor: string | number
  ) => {
    const current = reinvestimentos.find((r) => r.id === id);
    if (!current) return;
    const next = { ...current, [campo]: valor };
    setReinvestimentos(
      reinvestimentos.map((r) => (r.id === id ? next : r))
    );
    scheduleReinvAlteracao(id, next);
  };

  const removerReinvestimento = (id: number) => {
    if (!readOnly && !bloqueadoEdicao) {
      postUserActivity({
        action: "reinvestimento_exclusao",
        detail: JSON.stringify({ reinvestimentoId: id }),
      });
    }
    setReinvestimentos(reinvestimentos.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-amber-500/10 via-card/60 to-card/40 p-6 shadow-xl sm:p-8">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-amber-200/80">
          Fluxo financeiro
        </p>
        <h1 className="mt-2 text-center text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Reinvestimentos
        </h1>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-card/60 shadow-xl">
        <div className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total reinvestido
            </p>
            <p className="text-2xl font-semibold tabular-nums text-foreground sm:text-3xl">
              {formatCurrency(totalReinvestido)}
            </p>
          </div>
          <div className="p-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quantidade
            </p>
            <p className="text-2xl font-semibold tabular-nums text-foreground sm:text-3xl">
              {quantidadeReinvestimentos}
            </p>
          </div>
          <div className="p-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Média
            </p>
            <p className="text-2xl font-semibold tabular-nums text-amber-400 sm:text-3xl">
              {formatCurrency(mediaReinvestida)}
            </p>
          </div>
        </div>
      </div>

      <p className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-center text-sm leading-relaxed text-muted-foreground">
        {readOnly
          ? "Visualização dos reinvestimentos — edição desativada para o seu perfil."
          : "Registre cada valor reinvestido. O lucro final na aba Resumo é atualizado automaticamente."}
      </p>

      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-card/50 shadow-2xl shadow-black/40">
        <div className="bg-gradient-to-r from-amber-600 via-orange-500 to-rose-600 px-4 py-4 sm:px-6">
          <h2 className="text-center text-sm font-semibold tracking-wide text-white sm:text-base">
            Lançamentos
          </h2>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <th className="px-3 py-2 text-left w-16">Nº</th>
                <th className="px-3 py-2 text-left">Descrição</th>
                <th className="px-3 py-2 text-left w-40">Valor Reinvestido</th>
                <th className="px-3 py-2 text-left w-36">Data</th>
                <th className="px-3 py-2 text-left">Observações</th>
                {!readOnly && <th className="px-3 py-2 w-12" />}
              </tr>
            </thead>
            <tbody>
              {reinvestimentos.map((reinvestimento, index) => (
                <tr
                  key={reinvestimento.id}
                  className={`${index % 2 === 0 ? "bg-transparent" : "bg-white/[0.02]"} border-t border-white/10 text-sm text-foreground`}
                >
                  <td className="px-3 py-2 text-center">{index + 1}</td>
                  <td className="px-3 py-2">
                    <Input
                      value={reinvestimento.descricao}
                      onChange={(e) =>
                        atualizarReinvestimento(
                          reinvestimento.id,
                          "descricao",
                          e.target.value
                        )
                      }
                      className="bg-transparent border-[#2d3748] text-white h-9 text-sm"
                      placeholder="Descrição do reinvestimento..."
                      disabled={bloqueadoEdicao}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={reinvestimento.valor || ""}
                      onChange={(e) =>
                        atualizarReinvestimento(
                          reinvestimento.id,
                          "valor",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="bg-white border-[#2d3748] text-gray-900 h-9 text-sm"
                      placeholder="R$ 0,00"
                      disabled={bloqueadoEdicao}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="date"
                      value={reinvestimento.data}
                      onChange={(e) =>
                        atualizarReinvestimento(
                          reinvestimento.id,
                          "data",
                          e.target.value
                        )
                      }
                      className="bg-transparent border-[#2d3748] text-white h-9 text-sm"
                      disabled={bloqueadoEdicao}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      value={reinvestimento.observacoes}
                      onChange={(e) =>
                        atualizarReinvestimento(
                          reinvestimento.id,
                          "observacoes",
                          e.target.value
                        )
                      }
                      className="bg-transparent border-[#2d3748] text-white h-9 text-sm"
                      placeholder="Observações..."
                      disabled={bloqueadoEdicao}
                    />
                  </td>
                  {!readOnly && (
                    <td className="px-3 py-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removerReinvestimento(reinvestimento.id)}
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

        <div className="md:hidden p-3 space-y-3">
          {reinvestimentos.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-6">
              Nenhum reinvestimento cadastrado.
            </p>
          ) : (
            reinvestimentos.map((reinvestimento, index) => (
              <Card
                key={reinvestimento.id}
                className="border-white/10 bg-card/80 shadow-lg"
              >
                <CardContent className="p-4 space-y-3">
                  <span className="text-xs text-gray-400">
                    Reinvestimento #{index + 1}
                  </span>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Descrição</label>
                    <Input
                      value={reinvestimento.descricao}
                      onChange={(e) =>
                        atualizarReinvestimento(
                          reinvestimento.id,
                          "descricao",
                          e.target.value
                        )
                      }
                      className="bg-[#1a2332] border-[#2d3748] text-white h-11 text-base"
                      disabled={bloqueadoEdicao}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Valor</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={reinvestimento.valor || ""}
                        onChange={(e) =>
                          atualizarReinvestimento(
                            reinvestimento.id,
                            "valor",
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="bg-white border-[#2d3748] text-gray-900 h-11"
                        disabled={bloqueadoEdicao}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-400">Data</label>
                      <Input
                        type="date"
                        value={reinvestimento.data}
                        onChange={(e) =>
                          atualizarReinvestimento(
                            reinvestimento.id,
                            "data",
                            e.target.value
                          )
                        }
                        className="bg-[#1a2332] border-[#2d3748] text-white h-11"
                        disabled={bloqueadoEdicao}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400">Observações</label>
                    <Input
                      value={reinvestimento.observacoes}
                      onChange={(e) =>
                        atualizarReinvestimento(
                          reinvestimento.id,
                          "observacoes",
                          e.target.value
                        )
                      }
                      className="bg-[#1a2332] border-[#2d3748] text-white h-11"
                      disabled={bloqueadoEdicao}
                    />
                  </div>
                  {!readOnly && (
                    <Button
                      variant="outline"
                      className="w-full h-11 border-red-500/40 text-red-400"
                      disabled={bloqueadoEdicao}
                      onClick={() => removerReinvestimento(reinvestimento.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 bg-black/20 p-5 sm:flex-row sm:items-center">
          <Button
            onClick={adicionarReinvestimento}
            className="h-12 min-h-[48px] w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 text-base font-semibold text-white shadow-lg shadow-amber-900/30 transition-all duration-200 hover:brightness-110 disabled:opacity-50 sm:w-auto"
            disabled={bloqueadoEdicao}
          >
            <Plus className="h-5 w-5 mr-2" />
            Adicionar Reinvestimento
          </Button>
          {disabled && !readOnly && (
            <span className="text-sm text-amber-400">
              Inicie as operações para adicionar reinvestimentos
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
