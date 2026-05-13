"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import type { Venda, Reinvestimento } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ResumoLucroTabProps {
  vendas: Venda[];
  reinvestimentos: Reinvestimento[];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

const rowsConfig = (
  totalBrutoVendas: number,
  descontoTaxa: number,
  totalAposDesconto: number,
  totalReinvestido: number,
  lucroFinal: number,
  quantidadeVendas: number,
  quantidadeReinvestimentos: number
) => [
  { label: "Total bruto de vendas", value: formatCurrency(totalBrutoVendas) },
  {
    label: "Desconto / taxa de 30%",
    value: formatCurrency(descontoTaxa),
    valueClass: "text-rose-400",
  },
  { label: "Total após descontar 30%", value: formatCurrency(totalAposDesconto) },
  { label: "Total reinvestido", value: formatCurrency(totalReinvestido) },
  {
    label: "Lucro final real",
    value:
      lucroFinal >= 0
        ? formatCurrency(lucroFinal)
        : `(${formatCurrency(Math.abs(lucroFinal))})`,
    valueClass: lucroFinal >= 0 ? "text-emerald-400" : "text-rose-400",
    highlight: true,
  },
  { label: "Quantidade de vendas", value: String(quantidadeVendas) },
  {
    label: "Quantidade de reinvestimentos",
    value: String(quantidadeReinvestimentos),
  },
];

export function ResumoLucroTab({ vendas, reinvestimentos }: ResumoLucroTabProps) {
  const totalBrutoVendas = vendas.reduce((acc, v) => acc + v.valorTotal, 0);
  const descontoTaxa = totalBrutoVendas * 0.3;
  const totalAposDesconto = totalBrutoVendas * 0.7;
  const totalReinvestido = reinvestimentos.reduce((acc, r) => acc + r.valor, 0);
  const lucroFinal = totalAposDesconto - totalReinvestido;
  const quantidadeVendas = vendas.length;
  const quantidadeReinvestimentos = reinvestimentos.length;

  const chartData = [
    {
      name: "Resumo",
      vendasLiquidas: totalAposDesconto,
      reinvestido: totalReinvestido,
      lucroFinal,
    },
  ];

  const rows = rowsConfig(
    totalBrutoVendas,
    descontoTaxa,
    totalAposDesconto,
    totalReinvestido,
    lucroFinal,
    quantidadeVendas,
    quantidadeReinvestimentos
  );

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-card/80 via-card/50 to-primary/[0.06] p-6 shadow-xl shadow-black/30 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Relatório
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Resumo de lucro
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Visão consolidada das vendas, descontos, reinvestimentos e lucro.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 sm:mt-0">
            <TrendingUp className="h-4 w-4" />
            Atualização automática
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Resumo — mobile: cards / desktop: tabela */}
        <Card className="overflow-hidden border-white/[0.08] bg-card/60 shadow-xl">
          <CardHeader className="border-b border-white/10 pb-4">
            <CardTitle className="text-base font-semibold">Indicadores</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="md:hidden divide-y divide-white/10">
              {rows.map((r) => (
                <div
                  key={r.label}
                  className={cn(
                    "flex flex-col gap-1 px-5 py-4",
                    r.highlight && "bg-white/[0.03]"
                  )}
                >
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {r.label}
                  </span>
                  <span
                    className={cn(
                      "text-lg font-semibold tabular-nums text-foreground",
                      r.valueClass
                    )}
                  >
                    {r.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="hidden md:block">
              <table className="w-full">
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.label}
                      className={cn(
                        "border-b border-white/10 last:border-0",
                        r.highlight && "bg-white/[0.04]"
                      )}
                    >
                      <td
                        className={cn(
                          "px-6 py-4 text-sm",
                          r.highlight
                            ? "font-medium text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {r.label}
                      </td>
                      <td
                        className={cn(
                          "px-6 py-4 text-right text-sm font-semibold tabular-nums text-foreground",
                          r.valueClass
                        )}
                      >
                        {r.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-white/[0.08] bg-card/60 shadow-xl">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Indicadores rápidos
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Use a aba Reinvestimentos para lançar valores.
              </p>
            </CardHeader>
            <CardContent className="p-0">
              <div className="md:hidden divide-y divide-white/10">
                <div className="flex justify-between px-5 py-4">
                  <span className="text-sm text-muted-foreground">Vendas líquidas</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(totalAposDesconto)}
                  </span>
                </div>
                <div className="flex justify-between px-5 py-4">
                  <span className="text-sm text-muted-foreground">Reinvestido</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(totalReinvestido)}
                  </span>
                </div>
                <div className="flex justify-between bg-white/[0.03] px-5 py-4">
                  <span className="text-sm font-medium text-foreground">Lucro final</span>
                  <span
                    className={cn(
                      "font-bold tabular-nums",
                      lucroFinal >= 0 ? "text-emerald-400" : "text-rose-400"
                    )}
                  >
                    {lucroFinal >= 0
                      ? formatCurrency(lucroFinal)
                      : `(${formatCurrency(Math.abs(lucroFinal))})`}
                  </span>
                </div>
              </div>
              <div className="hidden overflow-hidden rounded-b-2xl md:block">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.03]">
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Indicador
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Valor
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-white/10">
                      <td className="px-6 py-3 text-sm text-muted-foreground">
                        Vendas líquidas
                      </td>
                      <td className="px-6 py-3 text-right text-sm font-medium tabular-nums">
                        {formatCurrency(totalAposDesconto)}
                      </td>
                    </tr>
                    <tr className="border-b border-white/10 bg-white/[0.02]">
                      <td className="px-6 py-3 text-sm text-muted-foreground">
                        Reinvestido
                      </td>
                      <td className="px-6 py-3 text-right text-sm font-medium tabular-nums">
                        {formatCurrency(totalReinvestido)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-6 py-3 text-sm font-medium text-foreground">
                        Lucro final
                      </td>
                      <td
                        className={cn(
                          "px-6 py-3 text-right text-sm font-bold tabular-nums",
                          lucroFinal >= 0 ? "text-emerald-400" : "text-rose-400"
                        )}
                      >
                        {lucroFinal >= 0
                          ? formatCurrency(lucroFinal)
                          : `(${formatCurrency(Math.abs(lucroFinal))})`}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-white/[0.08] bg-zinc-900/80 shadow-xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-base font-semibold text-foreground">
                Comparativo
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="h-64 sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis
                      type="number"
                      stroke="#71717a"
                      tick={{ fill: "#a1a1aa", fontSize: 11 }}
                      tickFormatter={(v) =>
                        new Intl.NumberFormat("pt-BR", {
                          notation: "compact",
                          maximumFractionDigits: 1,
                        }).format(v)
                      }
                    />
                    <YAxis type="category" dataKey="name" hide />
                    <Tooltip
                      cursor={{ fill: "rgba(255,255,255,0.04)" }}
                      contentStyle={{
                        backgroundColor: "#18181b",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        fontSize: "13px",
                      }}
                      labelStyle={{ color: "#fafafa" }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "12px", color: "#a1a1aa" }}
                      formatter={(value) =>
                        value === "vendasLiquidas"
                          ? "Vendas líquidas"
                          : value === "reinvestido"
                            ? "Reinvestido"
                            : "Lucro final"
                      }
                    />
                    <Bar
                      dataKey="vendasLiquidas"
                      name="vendasLiquidas"
                      fill="#6366f1"
                      radius={[0, 6, 6, 0]}
                      barSize={28}
                    />
                    <Bar
                      dataKey="reinvestido"
                      name="reinvestido"
                      fill="#f43f5e"
                      radius={[0, 6, 6, 0]}
                      barSize={28}
                    />
                    <Bar dataKey="lucroFinal" name="lucroFinal" radius={[0, 6, 6, 0]} barSize={28}>
                      <Cell
                        fill={lucroFinal >= 0 ? "#22c55e" : "#f43f5e"}
                        stroke={lucroFinal >= 0 ? "#16a34a" : "#be123c"}
                        strokeWidth={0}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
