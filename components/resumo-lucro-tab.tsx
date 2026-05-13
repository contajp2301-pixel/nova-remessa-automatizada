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
import type { Venda, Reinvestimento } from "@/lib/types";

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

export function ResumoLucroTab({ vendas, reinvestimentos }: ResumoLucroTabProps) {
  // Cálculos automáticos
  const totalBrutoVendas = vendas.reduce((acc, v) => acc + v.valorTotal, 0);
  const descontoTaxa = totalBrutoVendas * 0.3;
  const totalAposDesconto = totalBrutoVendas * 0.7;
  const totalReinvestido = reinvestimentos.reduce((acc, r) => acc + r.valor, 0);
  const lucroFinal = totalAposDesconto - totalReinvestido;
  const quantidadeVendas = vendas.length;
  const quantidadeReinvestimentos = reinvestimentos.length;

  // Dados para o gráfico
  const chartData = [
    {
      name: "Resumo Financeiro",
      vendasLiquidas: totalAposDesconto,
      reinvestido: totalReinvestido,
      lucroFinal: lucroFinal,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#1a2332] py-3 px-6 rounded-t-lg">
        <h1 className="text-xl font-bold text-white text-center tracking-wide">
          RESUMO DE LUCRO
        </h1>
      </div>

      {/* Resumo Automático Banner */}
      <div className="bg-[#22c55e] py-2 px-6 rounded-lg">
        <h2 className="text-white text-center font-semibold text-sm">
          RESUMO AUTOMÁTICO
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Painel de Resumo (Esquerda) */}
        <div className="bg-[#1a2332] rounded-lg overflow-hidden">
          <table className="w-full">
            <tbody>
              <ResumoRow label="Total bruto de vendas" value={formatCurrency(totalBrutoVendas)} />
              <ResumoRow 
                label="Desconto / taxa de 30%" 
                value={formatCurrency(descontoTaxa)} 
                valueColor="text-red-400" 
              />
              <ResumoRow label="Total após descontar 30%" value={formatCurrency(totalAposDesconto)} />
              <ResumoRow label="Total reinvestido" value={formatCurrency(totalReinvestido)} />
              <ResumoRow 
                label="LUCRO FINAL REAL APÓS TODOS OS REINVESTIMENTOS" 
                value={lucroFinal >= 0 ? formatCurrency(lucroFinal) : `(${formatCurrency(Math.abs(lucroFinal))})`}
                valueColor={lucroFinal >= 0 ? "text-green-400" : "text-red-400"}
                highlight
              />
              <ResumoRow label="Quantidade de vendas" value={quantidadeVendas.toString()} />
              <ResumoRow label="Quantidade de reinvestimentos" value={quantidadeReinvestimentos.toString()} />
            </tbody>
          </table>
        </div>

        {/* Painel Direito */}
        <div className="space-y-4">
          {/* Atalho para Reinvestimento */}
          <div className="bg-[#0ea5a5] py-2 px-4 rounded-lg">
            <h3 className="text-white text-center font-semibold text-sm">
              ATALHO PARA REINVESTIMENTO
            </h3>
          </div>
          <p className="text-gray-400 text-sm text-center italic">
            Use a aba Reinvestimentos para lançar quantos valores quiser.
          </p>

          {/* Tabela de Indicadores */}
          <div className="bg-[#1a2332] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-[#1e293b]">
                  <th className="px-4 py-2 text-left text-white text-sm font-semibold">
                    Indicador
                  </th>
                  <th className="px-4 py-2 text-left text-white text-sm font-semibold">
                    Valor
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#2d3748]">
                  <td className="px-4 py-2 text-gray-300 text-sm">Vendas líquidas</td>
                  <td className="px-4 py-2 text-white text-sm">{formatCurrency(totalAposDesconto)}</td>
                </tr>
                <tr className="border-t border-[#2d3748] bg-[#0f1419]">
                  <td className="px-4 py-2 text-gray-300 text-sm">Reinvestido</td>
                  <td className="px-4 py-2 text-white text-sm">{formatCurrency(totalReinvestido)}</td>
                </tr>
                <tr className="border-t border-[#2d3748]">
                  <td className="px-4 py-2 text-gray-300 text-sm">Lucro final</td>
                  <td className={`px-4 py-2 text-sm font-semibold ${lucroFinal >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {lucroFinal >= 0 ? formatCurrency(lucroFinal) : `(${formatCurrency(Math.abs(lucroFinal))})`}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Gráfico */}
          <div className="bg-white rounded-lg p-4">
            <h4 className="text-gray-800 font-semibold text-center mb-4 text-sm">
              Resumo Financeiro
            </h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={(v) => formatCurrency(v)} />
                <YAxis type="category" dataKey="name" hide />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  labelStyle={{ color: "#333" }}
                />
                <Legend />
                <Bar dataKey="vendasLiquidas" name="Vendas líquidas" fill="#3b82f6" barSize={40} />
                <Bar dataKey="reinvestido" name="Reinvestido" fill="#b91c1c" barSize={40} />
                <Bar dataKey="lucroFinal" name="Lucro final" barSize={40}>
                  <Cell fill={lucroFinal >= 0 ? "#f5f5f5" : "#fecaca"} stroke={lucroFinal >= 0 ? "#999" : "#ef4444"} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResumoRow({ 
  label, 
  value, 
  valueColor = "text-white",
  highlight = false 
}: { 
  label: string; 
  value: string; 
  valueColor?: string;
  highlight?: boolean;
}) {
  return (
    <tr className={`border-b border-[#2d3748] ${highlight ? "bg-[#1e293b]" : ""}`}>
      <td className={`px-4 py-3 text-sm ${highlight ? "text-white font-semibold" : "text-gray-300"}`}>
        {label}
      </td>
      <td className={`px-4 py-3 text-sm font-semibold ${valueColor}`}>
        {value}
      </td>
    </tr>
  );
}
