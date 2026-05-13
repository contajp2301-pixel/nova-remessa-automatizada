"use client";

import { useMemo, useEffect, useState } from "react";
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
  const [activeTodayCount, setActiveTodayCount] = useState<number | null>(null);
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

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/activity?summary=1");
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { activeTodayCount?: number };
        setActiveTodayCount(data.activeTodayCount ?? 0);
      } catch {
        if (!cancelled) setActiveTodayCount(null);
      }
    };
    void load();
    const id = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      void load();
    }, 5000);
    const onVis = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [isAdmin]);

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
    <div className="mb-10 space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-rose-500/25 bg-gradient-to-br from-rose-500/15 via-transparent to-transparent p-6 shadow-lg shadow-rose-950/20 sm:flex-row sm:items-center sm:gap-5 sm:p-7">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/20 ring-1 ring-inset ring-rose-400/30">
          <Eye className="h-6 w-6 text-rose-300" />
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Painel do administrador
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Operações do dia — {hojeFormatado}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-white/[0.08] bg-card/70 shadow-xl transition-transform duration-200 hover:-translate-y-0.5">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Usuários ativos hoje
                </p>
                <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
                  {activeTodayCount ?? "—"}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground/90">
                  Login, dashboard, operações, vendas e reinvestimentos (registro
                  no servidor).
                </p>
              </div>
              <div className="rounded-xl bg-primary/15 p-3 ring-1 ring-inset ring-primary/20">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/[0.08] bg-card/70 shadow-xl transition-transform duration-200 hover:-translate-y-0.5">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Lançamentos hoje
                </p>
                <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
                  {totalOperacoesDia}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-500/15 p-3 ring-1 ring-inset ring-emerald-400/20">
                <ShoppingCart className="h-5 w-5 text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/[0.08] bg-card/70 shadow-xl transition-transform duration-200 hover:-translate-y-0.5">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Vendas hoje
                </p>
                <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight text-emerald-400 sm:text-2xl">
                  {formatCurrency(totalVendasDia)}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-500/15 p-3 ring-1 ring-inset ring-emerald-400/20">
                <DollarSign className="h-5 w-5 text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/[0.08] bg-card/70 shadow-xl transition-transform duration-200 hover:-translate-y-0.5">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Reinvestido hoje
                </p>
                <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight text-amber-400 sm:text-2xl">
                  {formatCurrency(totalReinvestidoDia)}
                </p>
              </div>
              <div className="rounded-xl bg-amber-500/15 p-3 ring-1 ring-inset ring-amber-400/25">
                <TrendingDown className="h-5 w-5 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {operacoesHoje.length > 0 ? (
        <Card className="border-white/[0.08] bg-card/60 shadow-2xl shadow-black/40">
          <CardHeader className="border-b border-white/10 pb-4">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <Calendar className="h-5 w-5 text-primary" />
              Por colaborador
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 pt-6">
            {operacoesHoje.map((op) => (
              <div
                key={op.usuarioId}
                className="rounded-2xl border border-white/[0.07] bg-black/25 p-5 shadow-inner transition-shadow duration-200 hover:shadow-lg hover:shadow-black/30"
              >
                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md ring-2 ring-white/10 ${getCargoColor(op.cargo)}`}
                    >
                      {op.usuario
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{op.usuario}</p>
                      <Badge
                        variant="outline"
                        className="mt-1 border-white/15 text-xs text-muted-foreground"
                      >
                        {getCargoLabel(op.cargo)}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Saldo do dia
                    </p>
                    <p className="text-xl font-semibold tabular-nums text-emerald-400">
                      {formatCurrency(op.totalVendas - op.totalReinvestido)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Vendas ({op.vendas.length})
                    </p>
                    {op.vendas.length > 0 ? (
                      <div className="space-y-2">
                        {op.vendas.map((venda) => (
                          <div
                            key={venda.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 text-sm"
                          >
                            <span className="truncate text-muted-foreground">
                              {venda.nomeCliente || `Venda #${venda.id}`}
                            </span>
                            <span className="shrink-0 font-medium tabular-nums text-emerald-400">
                              {formatCurrency(venda.valorTotal)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs italic text-muted-foreground">Nenhuma venda</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Reinvestimentos ({op.reinvestimentos.length})
                    </p>
                    {op.reinvestimentos.length > 0 ? (
                      <div className="space-y-2">
                        {op.reinvestimentos.map((reinv) => (
                          <div
                            key={reinv.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 text-sm"
                          >
                            <span className="truncate text-muted-foreground">
                              {reinv.descricao || `Reinv. #${reinv.id}`}
                            </span>
                            <span className="shrink-0 font-medium tabular-nums text-amber-400">
                              {formatCurrency(reinv.valor)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs italic text-muted-foreground">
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
        <Card className="border-dashed border-white/15 bg-card/40 shadow-xl">
          <CardContent className="p-12 text-center">
            <Calendar className="mx-auto mb-4 h-14 w-14 text-muted-foreground/40" />
            <p className="text-base font-medium text-foreground">
              Nenhuma operação hoje
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Os lançamentos aparecerão aqui em tempo real.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
