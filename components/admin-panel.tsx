"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useAuth, getCargoLabel, getCargoColor } from "@/contexts/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  ShoppingCart,
  TrendingDown,
  Calendar,
  DollarSign,
  Eye,
} from "lucide-react";
import type { Venda, Reinvestimento, DadosUsuario, Cargo } from "@/lib/types";

interface AdminPanelProps {
  dadosPorUsuario: Record<string, DadosUsuario>;
}

function nomeUsuarioNosDados(
  usuarioId: string,
  dados: DadosUsuario | undefined
): string {
  if (!dados) return "Colaborador";
  const v = dados.vendas.find((x) => x.usuarioId === usuarioId);
  if (v?.usuarioNome) return v.usuarioNome;
  const r = dados.reinvestimentos.find((x) => x.usuarioId === usuarioId);
  if (r?.usuarioNome) return r.usuarioNome;
  return "Colaborador";
}

export function AdminPanel({ dadosPorUsuario }: AdminPanelProps) {
  const { isAdmin } = useAuth();
  const hoje = format(new Date(), "yyyy-MM-dd");
  const hojeFormatado = format(new Date(), "dd 'de' MMMM 'de' yyyy", {
    locale: ptBR,
  });

  const operacoesHoje = useMemo(() => {
    const out: {
      usuario: string;
      usuarioId: string;
      cargo: Cargo;
      vendas: Venda[];
      reinvestimentos: Reinvestimento[];
      totalVendas: number;
      totalReinvestido: number;
    }[] = [];

    for (const usuarioId of Object.keys(dadosPorUsuario)) {
      const dados = dadosPorUsuario[usuarioId];
      if (!dados) continue;

      const vendasHoje = dados.vendas.filter((v) => v.dataVenda === hoje);
      const reinvestimentosHoje = dados.reinvestimentos.filter(
        (r) => r.data === hoje
      );

      if (vendasHoje.length > 0 || reinvestimentosHoje.length > 0) {
        out.push({
          usuario: nomeUsuarioNosDados(usuarioId, dados),
          usuarioId,
          cargo: "funcionario",
          vendas: vendasHoje,
          reinvestimentos: reinvestimentosHoje,
          totalVendas: vendasHoje.reduce((acc, v) => acc + v.valorTotal, 0),
          totalReinvestido: reinvestimentosHoje.reduce(
            (acc, r) => acc + r.valor,
            0
          ),
        });
      }
    }
    return out;
  }, [dadosPorUsuario, hoje]);

  if (!isAdmin) return null;

  const totalVendasDia = operacoesHoje.reduce((acc, o) => acc + o.totalVendas, 0);
  const totalReinvestidoDia = operacoesHoje.reduce(
    (acc, o) => acc + o.totalReinvestido,
    0
  );
  const totalOperacoesDia = operacoesHoje.reduce(
    (acc, o) => acc + o.vendas.length + o.reinvestimentos.length,
    0
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <div className="mb-6 space-y-4">
      <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-red-500/10 to-red-500/5 border border-red-500/20 rounded-lg">
        <Eye className="h-6 w-6 text-red-400" />
        <div>
          <h2 className="text-lg font-bold text-white">Painel do Administrador</h2>
          <p className="text-sm text-gray-400">
            Visualização de todas as operações do dia - {hojeFormatado}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-[#1a2332] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Users className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Usuários Ativos Hoje</p>
                <p className="text-2xl font-bold text-white">{operacoesHoje.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a2332] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <ShoppingCart className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Total Operações Hoje</p>
                <p className="text-2xl font-bold text-white">{totalOperacoesDia}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a2332] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <DollarSign className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Total Vendas Hoje</p>
                <p className="text-xl font-bold text-emerald-400">
                  {formatCurrency(totalVendasDia)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a2332] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <TrendingDown className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Total Reinvestido Hoje</p>
                <p className="text-xl font-bold text-amber-400">
                  {formatCurrency(totalReinvestidoDia)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {operacoesHoje.length > 0 ? (
        <Card className="bg-[#1a2332] border-[#2d3748]">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Operações do Dia por Usuário
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {operacoesHoje.map((op) => (
              <div
                key={op.usuarioId}
                className="p-4 bg-[#0f1419] rounded-lg border border-[#2d3748]"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full ${getCargoColor(op.cargo)} flex items-center justify-center text-white font-bold text-xs`}
                    >
                      {op.usuario
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <p className="text-white font-medium">{op.usuario}</p>
                      <Badge
                        variant="outline"
                        className="text-xs border-[#2d3748] text-gray-400"
                      >
                        {getCargoLabel(op.cargo)}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Total do Dia</p>
                    <p className="text-lg font-bold text-emerald-400">
                      {formatCurrency(op.totalVendas - op.totalReinvestido)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-gray-400 font-medium">
                      Vendas ({op.vendas.length})
                    </p>
                    {op.vendas.length > 0 ? (
                      <div className="space-y-1">
                        {op.vendas.map((venda) => (
                          <div
                            key={venda.id}
                            className="flex justify-between text-sm p-2 bg-[#1a2332] rounded"
                          >
                            <span className="text-gray-300 truncate max-w-[120px]">
                              {venda.nomeCliente || `Venda #${venda.id}`}
                            </span>
                            <span className="text-green-400 font-medium">
                              {formatCurrency(venda.valorTotal)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 italic">Nenhuma venda</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-gray-400 font-medium">
                      Reinvestimentos ({op.reinvestimentos.length})
                    </p>
                    {op.reinvestimentos.length > 0 ? (
                      <div className="space-y-1">
                        {op.reinvestimentos.map((reinv) => (
                          <div
                            key={reinv.id}
                            className="flex justify-between text-sm p-2 bg-[#1a2332] rounded"
                          >
                            <span className="text-gray-300 truncate max-w-[120px]">
                              {reinv.descricao || `Reinv. #${reinv.id}`}
                            </span>
                            <span className="text-amber-400 font-medium">
                              {formatCurrency(reinv.valor)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 italic">
                        Nenhum reinvestimento
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-[#1a2332] border-[#2d3748]">
          <CardContent className="p-8 text-center">
            <Calendar className="h-12 w-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">Nenhuma operação registrada hoje</p>
            <p className="text-gray-500 text-sm">
              As operações aparecerão aqui conforme forem sendo registradas
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
