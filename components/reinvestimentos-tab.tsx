"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { Reinvestimento } from "@/lib/types";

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
  };

  const atualizarReinvestimento = (
    id: number,
    campo: keyof Reinvestimento,
    valor: string | number
  ) => {
    setReinvestimentos(
      reinvestimentos.map((r) => (r.id === id ? { ...r, [campo]: valor } : r))
    );
  };

  const removerReinvestimento = (id: number) => {
    setReinvestimentos(reinvestimentos.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#1a2332] py-3 px-6 rounded-t-lg">
        <h1 className="text-xl font-bold text-white text-center tracking-wide">
          CONTROLE DE REINVESTIMENTOS
        </h1>
      </div>

      <div className="bg-[#1a2332] rounded-lg overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#2d3748] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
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

      <p className="text-center text-red-400 text-sm px-2">
        {readOnly
          ? "Visualização dos reinvestimentos — edição desativada para o seu perfil."
          : "REGISTRE AQUI TODOS OS VALORES REINVESTIDOS • O LUCRO FINAL SERÁ CALCULADO AUTOMATICAMENTE"}
      </p>

      <div className="bg-[#1a2332] rounded-lg overflow-hidden">
        <div className="bg-[#0ea5a5] py-3 px-4">
          <h2 className="text-white text-center font-semibold text-sm md:text-base">
            REGISTRE AQUI CADA VALOR REINVESTIDO
          </h2>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="bg-[#1e293b] text-white text-xs">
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
                  className={`${
                    index % 2 === 0 ? "bg-[#0f1419]" : "bg-[#1a2332]"
                  } text-white text-sm border-t border-[#2d3748]`}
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
                className="border-[#2d3748] bg-[#0f1419] text-white"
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

        <div className="p-4 border-t border-[#2d3748] flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            onClick={adicionarReinvestimento}
            className="bg-[#0ea5a5] hover:bg-[#0d9494] text-white h-11 min-h-[44px] px-5 text-base disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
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
