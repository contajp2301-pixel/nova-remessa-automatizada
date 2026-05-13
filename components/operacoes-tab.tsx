"use client";

import { useState, useMemo } from "react";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, subWeeks, addWeeks } from "date-fns";
import { ptBR } from "date-fns/locale";
import { 
  Clock, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  User,
  Calendar,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  StopCircle,
  ShoppingCart,
  Repeat,
  History
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type {
  DadosUsuario,
  StatusOperacao,
  Venda,
  Reinvestimento,
  HistoricoOperacao,
} from "@/lib/types";

function nomeColaborador(usuarioId: string, dados: DadosUsuario | undefined) {
  if (!dados) return "Colaborador";
  return (
    dados.vendas.find((v) => v.usuarioId === usuarioId)?.usuarioNome ??
    dados.reinvestimentos.find((r) => r.usuarioId === usuarioId)?.usuarioNome ??
    "Colaborador"
  );
}

interface OperacoesTabProps {
  dadosPorUsuario: Record<string, DadosUsuario>;
  statusOperacoes: Record<string, StatusOperacao>;
  historicoOperacoes: HistoricoOperacao[];
  onIniciarOperacoes: (usuarioId: string, usuarioNome: string) => void;
  onEncerrarOperacoes: (usuarioId: string, usuarioNome: string) => void;
  /** Gerentes e outros perfis podem apenas acompanhar. */
  readOnly?: boolean;
}

interface OperadorCardProps {
  usuario: { id: string; nome: string; cargo: string };
  dados: DadosUsuario;
  status: StatusOperacao | undefined;
  historicoUsuario: HistoricoOperacao[];
  dataFiltro: string;
  onIniciarOperacoes: () => void;
  onEncerrarOperacoes: () => void;
  readOnly?: boolean;
}

function OperadorCard({ 
  usuario, 
  dados, 
  status, 
  historicoUsuario,
  dataFiltro,
  onIniciarOperacoes,
  onEncerrarOperacoes,
  readOnly = false,
}: OperadorCardProps) {
  const [expandido, setExpandido] = useState(false);
  const [mostrarHistorico, setMostrarHistorico] = useState(false);

  // Filtrar vendas e reinvestimentos pela data
  const vendasDoDia = dados.vendas.filter((v) => v.dataVenda === dataFiltro);
  const reinvestimentosDoDia = dados.reinvestimentos.filter((r) => r.data === dataFiltro);

  // Calcular totais
  const totalVendas = vendasDoDia.reduce((acc, v) => acc + v.valorTotal, 0);
  const totalDescontado = totalVendas * 0.3;
  const totalLiquido = totalVendas * 0.7;
  const totalReinvestido = reinvestimentosDoDia.reduce((acc, r) => acc + r.valor, 0);
  const lucroFinal = totalLiquido - totalReinvestido;

  // Status das operações
  const operacoesAtivas = status?.ativo || false;
  const horaInicio = status?.inicioTimestamp 
    ? format(new Date(status.inicioTimestamp), "HH:mm", { locale: ptBR })
    : null;

  // Histórico do dia selecionado
  const historicoDoDia = historicoUsuario.filter(h => h.data === dataFiltro);

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-card/60 shadow-lg overflow-hidden">
      {/* Header do card */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div 
            className="flex items-center gap-3 flex-1 cursor-pointer"
            onClick={() => setExpandido(!expandido)}
          >
            <div className={`p-2 rounded-full ${operacoesAtivas ? "bg-green-500/20" : "bg-gray-500/20"}`}>
              <User className={`h-5 w-5 ${operacoesAtivas ? "text-green-400" : "text-muted-foreground"}`} />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{usuario.nome}</h3>
              <div className="flex items-center gap-2 text-sm">
                {operacoesAtivas ? (
                  <span className="flex items-center gap-1 text-green-400">
                    <PlayCircle className="h-3.5 w-3.5" />
                    Ativo desde {horaInicio}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-gray-500">
                    <StopCircle className="h-3.5 w-3.5" />
                    Inativo
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Mini stats */}
            <div className="hidden md:flex items-center gap-4">
              <div className="text-center">
                <p className="text-xs text-muted-foreground">Vendas</p>
                <p className="text-sm font-semibold text-foreground">{vendasDoDia.length}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground">Total Vendido</p>
                <p className="text-sm font-semibold text-blue-400">{formatCurrency(totalVendas)}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground">Lucro</p>
                <p className={`text-sm font-semibold ${lucroFinal >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {formatCurrency(lucroFinal)}
                </p>
              </div>
            </div>

            {/* Botões de controle */}
            {!readOnly && (
              <div className="flex items-center gap-2">
                {!operacoesAtivas ? (
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onIniciarOperacoes();
                    }}
                    className="min-h-10 bg-green-600 px-3 text-white hover:bg-green-700"
                  >
                    <PlayCircle className="h-4 w-4 mr-1" />
                    Iniciar Vendas
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEncerrarOperacoes();
                    }}
                    className="min-h-10 bg-red-600 px-3 text-white hover:bg-red-700"
                  >
                    <StopCircle className="h-4 w-4 mr-1" />
                    Encerrar Vendas
                  </Button>
                )}
              </div>
            )}

            <button 
              onClick={() => setExpandido(!expandido)}
              className="p-1 hover:bg-white/[0.06] rounded transition-colors"
            >
              {expandido ? (
                <ChevronUp className="h-5 w-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Conteúdo expandido */}
      {expandido && (
        <div className="border-t border-white/10 p-4">
          {/* Tabs internas */}
          <div className="flex gap-2 mb-4">
            <Button
              size="sm"
              variant={!mostrarHistorico ? "default" : "outline"}
              onClick={() => setMostrarHistorico(false)}
              className={!mostrarHistorico ? "bg-primary text-primary-foreground" : "border-white/10 text-muted-foreground"}
            >
              <ShoppingCart className="h-4 w-4 mr-1" />
              Operações do Dia
            </Button>
            <Button
              size="sm"
              variant={mostrarHistorico ? "default" : "outline"}
              onClick={() => setMostrarHistorico(true)}
              className={mostrarHistorico ? "bg-primary text-primary-foreground" : "border-white/10 text-muted-foreground"}
            >
              <History className="h-4 w-4 mr-1" />
              Histórico ({historicoUsuario.length})
            </Button>
          </div>

          {!mostrarHistorico ? (
            <>
              {/* Cards de resumo */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                <div className="bg-black/30 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Total Bruto
                  </div>
                  <p className="text-lg font-bold text-foreground">{formatCurrency(totalVendas)}</p>
                </div>
                <div className="bg-black/30 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <TrendingDown className="h-3.5 w-3.5" />
                    Desconto (30%)
                  </div>
                  <p className="text-lg font-bold text-red-400">-{formatCurrency(totalDescontado)}</p>
                </div>
                <div className="bg-black/30 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <DollarSign className="h-3.5 w-3.5" />
                    Total Líquido
                  </div>
                  <p className="text-lg font-bold text-blue-400">{formatCurrency(totalLiquido)}</p>
                </div>
                <div className="bg-black/30 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <Repeat className="h-3.5 w-3.5" />
                    Reinvestido
                  </div>
                  <p className="text-lg font-bold text-amber-400">-{formatCurrency(totalReinvestido)}</p>
                </div>
                <div className={`rounded-lg p-3 ${lucroFinal >= 0 ? "bg-green-500/10" : "bg-red-500/10"}`}>
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Lucro Final
                  </div>
                  <p className={`text-lg font-bold ${lucroFinal >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {formatCurrency(lucroFinal)}
                  </p>
                </div>
              </div>

              {/* Tabelas de vendas e reinvestimentos */}
              <div className="grid md:grid-cols-2 gap-4">
                {/* Vendas */}
                <div className="bg-black/30 rounded-lg p-4">
                  <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4 text-blue-400" />
                    Vendas do Dia ({vendasDoDia.length})
                  </h4>
                  {vendasDoDia.length === 0 ? (
                    <p className="text-gray-500 text-sm">Nenhuma venda registrada</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {vendasDoDia.map((venda) => (
                        <VendaItem key={venda.id} venda={venda} />
                      ))}
                    </div>
                  )}
                </div>

                {/* Reinvestimentos */}
                <div className="bg-black/30 rounded-lg p-4">
                  <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Repeat className="h-4 w-4 text-amber-400" />
                    Reinvestimentos do Dia ({reinvestimentosDoDia.length})
                  </h4>
                  {reinvestimentosDoDia.length === 0 ? (
                    <p className="text-gray-500 text-sm">Nenhum reinvestimento registrado</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {reinvestimentosDoDia.map((reinv) => (
                        <ReinvestimentoItem key={reinv.id} reinvestimento={reinv} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Histórico de operações */
            <div className="space-y-3">
              {historicoUsuario.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nenhum histórico de operações</p>
              ) : (
                historicoUsuario.slice().reverse().map((historico) => (
                  <HistoricoItem key={historico.id} historico={historico} />
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function HistoricoItem({ historico }: { historico: HistoricoOperacao }) {
  const [expandido, setExpandido] = useState(false);
  
  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  const dataFormatada = format(new Date(historico.data), "dd/MM/yyyy", { locale: ptBR });
  const horaInicio = format(new Date(historico.inicioTimestamp), "HH:mm", { locale: ptBR });
  const horaFim = format(new Date(historico.fimTimestamp), "HH:mm", { locale: ptBR });

  return (
    <div className="bg-black/30 rounded-lg border border-white/10 overflow-hidden">
      <div 
        className="p-3 cursor-pointer transition-colors hover:bg-white/[0.04]"
        onClick={() => setExpandido(!expandido)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Calendar className="h-4 w-4 text-blue-400" />
            </div>
            <div>
              <p className="font-medium text-foreground">{dataFormatada}</p>
              <p className="text-xs text-muted-foreground">
                <Clock className="h-3 w-3 inline mr-1" />
                {horaInicio} - {horaFim}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">{historico.quantidadeVendas} vendas</p>
              <p className={`font-semibold ${historico.lucroFinal >= 0 ? "text-green-400" : "text-red-400"}`}>
                {formatCurrency(historico.lucroFinal)}
              </p>
            </div>
            {expandido ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </div>
      </div>

      {expandido && (
        <div className="border-t border-white/10 p-3 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="rounded-lg border border-white/5 bg-white/[0.04] p-2">
              <p className="text-xs text-muted-foreground">Total Bruto</p>
              <p className="font-semibold text-foreground">{formatCurrency(historico.totalVendas)}</p>
            </div>
            <div className="rounded-lg border border-white/5 bg-white/[0.04] p-2">
              <p className="text-xs text-muted-foreground">Total Líquido</p>
              <p className="font-semibold text-blue-400">{formatCurrency(historico.totalVendas * 0.7)}</p>
            </div>
            <div className="rounded-lg border border-white/5 bg-white/[0.04] p-2">
              <p className="text-xs text-muted-foreground">Reinvestido</p>
              <p className="font-semibold text-amber-400">{formatCurrency(historico.totalReinvestido)}</p>
            </div>
            <div className="rounded-lg border border-white/5 bg-white/[0.04] p-2">
              <p className="text-xs text-muted-foreground">Lucro Final</p>
              <p className={`font-semibold ${historico.lucroFinal >= 0 ? "text-green-400" : "text-red-400"}`}>
                {formatCurrency(historico.lucroFinal)}
              </p>
            </div>
          </div>

          {/* Lista de vendas do histórico */}
          {historico.vendas.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Vendas ({historico.vendas.length})</p>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {historico.vendas.map((venda) => (
                  <VendaItem key={venda.id} venda={venda} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function VendaItem({ venda }: { venda: Venda }) {
  const statusColors = {
    Pago: "bg-green-500/20 text-green-400",
    Pendente: "bg-amber-500/20 text-amber-400",
    Cancelado: "bg-red-500/20 text-red-400",
  };

  return (
    <div className="flex items-center justify-between p-2 rounded-lg border border-white/5 bg-white/[0.04]">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground truncate">{venda.nomeCliente || "Sem nome"}</p>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-1.5 py-0.5 rounded ${statusColors[venda.status]}`}>
            {venda.status}
          </span>
          <span className="text-xs text-gray-500">{venda.formaPagamento}</span>
        </div>
      </div>
      <p className="text-sm font-semibold text-blue-400 ml-2">
        {venda.valorTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
      </p>
    </div>
  );
}

function ReinvestimentoItem({ reinvestimento }: { reinvestimento: Reinvestimento }) {
  return (
    <div className="flex items-center justify-between p-2 rounded-lg border border-white/5 bg-white/[0.04]">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground truncate">{reinvestimento.descricao || "Sem descrição"}</p>
        {reinvestimento.observacoes && (
          <p className="text-xs text-gray-500 truncate">{reinvestimento.observacoes}</p>
        )}
      </div>
      <p className="text-sm font-semibold text-amber-400 ml-2">
        -{reinvestimento.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
      </p>
    </div>
  );
}

export function OperacoesTab({ 
  dadosPorUsuario, 
  statusOperacoes, 
  historicoOperacoes,
  onIniciarOperacoes,
  onEncerrarOperacoes,
  readOnly = false,
}: OperacoesTabProps) {
  const [dataFiltro, setDataFiltro] = useState(format(new Date(), "yyyy-MM-dd"));
  const [semanaOffset, setSemanaOffset] = useState(0);

  const funcionarios = useMemo(() => {
    const ids = new Set<string>();
    Object.keys(dadosPorUsuario).forEach((id) => ids.add(id));
    Object.keys(statusOperacoes).forEach((id) => ids.add(id));
    historicoOperacoes.forEach((h) => ids.add(h.usuarioId));
    return Array.from(ids).map((id) => ({
      id,
      nome: nomeColaborador(id, dadosPorUsuario[id]),
      cargo: "funcionario" as const,
    }));
  }, [dadosPorUsuario, statusOperacoes, historicoOperacoes]);

  // Calcular semana atual
  const hoje = new Date();
  const inicioSemana = startOfWeek(subWeeks(hoje, -semanaOffset), { weekStartsOn: 1 });
  const fimSemana = endOfWeek(subWeeks(hoje, -semanaOffset), { weekStartsOn: 1 });
  const diasDaSemana = eachDayOfInterval({ start: inicioSemana, end: fimSemana });

  // Calcular dados semanais para o gráfico
  const dadosSemanais = useMemo(() => {
    return diasDaSemana.map((dia) => {
      const dataStr = format(dia, "yyyy-MM-dd");
      let totalVendas = 0;
      let totalReinvestido = 0;
      let lucro = 0;

      // Somar de todos os históricos do dia
      historicoOperacoes.forEach((h) => {
        if (h.data === dataStr) {
          totalVendas += h.totalVendas;
          totalReinvestido += h.totalReinvestido;
          lucro += h.lucroFinal;
        }
      });

      // Somar também das operações atuais (não encerradas)
      Object.values(dadosPorUsuario).forEach((dados) => {
        const vendasDoDia = dados.vendas.filter((v) => v.dataVenda === dataStr);
        const reinvDoDia = dados.reinvestimentos.filter((r) => r.data === dataStr);
        
        // Verificar se não está no histórico para não duplicar
        const totalV = vendasDoDia.reduce((acc, v) => acc + v.valorTotal, 0);
        const totalR = reinvDoDia.reduce((acc, r) => acc + r.valor, 0);
        
        // Só adiciona se não tiver no histórico (operações ainda não encerradas)
        if (!historicoOperacoes.some(h => h.data === dataStr && h.vendas.some(v => vendasDoDia.some(vd => vd.id === v.id)))) {
          totalVendas += totalV;
          totalReinvestido += totalR;
          lucro += (totalV * 0.7) - totalR;
        }
      });

      return {
        dia: format(dia, "EEE", { locale: ptBR }),
        data: format(dia, "dd/MM"),
        vendas: totalVendas,
        reinvestido: totalReinvestido,
        lucro: lucro,
      };
    });
  }, [diasDaSemana, historicoOperacoes, dadosPorUsuario]);

  // Totais da semana
  const totaisSemana = useMemo(() => {
    return dadosSemanais.reduce(
      (acc, dia) => ({
        vendas: acc.vendas + dia.vendas,
        reinvestido: acc.reinvestido + dia.reinvestido,
        lucro: acc.lucro + dia.lucro,
      }),
      { vendas: 0, reinvestido: 0, lucro: 0 }
    );
  }, [dadosSemanais]);

  // Calcular totais gerais do dia
  const calcularTotais = () => {
    let totalVendas = 0;
    let totalReinvestido = 0;
    let quantidadeVendas = 0;

    Object.entries(dadosPorUsuario).forEach(([, dados]) => {
      const vendasDoDia = dados.vendas.filter((v) => v.dataVenda === dataFiltro);
      const reinvDoDia = dados.reinvestimentos.filter((r) => r.data === dataFiltro);
      
      totalVendas += vendasDoDia.reduce((acc, v) => acc + v.valorTotal, 0);
      totalReinvestido += reinvDoDia.reduce((acc, r) => acc + r.valor, 0);
      quantidadeVendas += vendasDoDia.length;
    });

    const totalLiquido = totalVendas * 0.7;
    const lucroTotal = totalLiquido - totalReinvestido;

    return { totalVendas, totalLiquido, totalReinvestido, lucroTotal, quantidadeVendas };
  };

  const totais = calcularTotais();
  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  // Contar operadores ativos
  const operadoresAtivos = Object.values(statusOperacoes).filter((s) => s.ativo).length;

  return (
    <div className="space-y-6">
      {/* Header com filtro de data */}
      <div className="rounded-2xl bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-600 p-5 shadow-lg shadow-teal-900/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Painel de Operações</h2>
            <p className="text-sm text-white/85">
              {readOnly
                ? "Visualização das operações da equipe (somente leitura)."
                : "Acompanhe e controle as operações dos colaboradores."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-white" />
            <Input
              type="date"
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
              className="bg-white/20 border-white/30 text-white w-40 [color-scheme:dark]"
            />
          </div>
        </div>
      </div>

      {/* Painel de Lucro Semanal */}
      <div className="rounded-2xl border border-white/10 bg-card/60 shadow-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-400" />
            <h3 className="text-lg font-semibold text-foreground">Lucro Semanal</h3>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSemanaOffset(semanaOffset - 1)}
              className="border-white/10 text-muted-foreground hover:bg-white/[0.06]"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground min-w-[180px] text-center">
              {format(inicioSemana, "dd/MM", { locale: ptBR })} - {format(fimSemana, "dd/MM/yyyy", { locale: ptBR })}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSemanaOffset(semanaOffset + 1)}
              disabled={semanaOffset >= 0}
              className="border-white/10 text-muted-foreground hover:bg-white/[0.06] disabled:opacity-50"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Totais da semana */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="bg-black/30 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Total Vendas (Semana)</p>
            <p className="text-xl font-bold text-blue-400">{formatCurrency(totaisSemana.vendas)}</p>
          </div>
          <div className="bg-black/30 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Total Reinvestido</p>
            <p className="text-xl font-bold text-amber-400">{formatCurrency(totaisSemana.reinvestido)}</p>
          </div>
          <div className={`rounded-lg p-3 ${totaisSemana.lucro >= 0 ? "bg-green-500/10" : "bg-red-500/10"}`}>
            <p className="text-xs text-muted-foreground mb-1">Lucro da Semana</p>
            <p className={`text-xl font-bold ${totaisSemana.lucro >= 0 ? "text-green-400" : "text-red-400"}`}>
              {formatCurrency(totaisSemana.lucro)}
            </p>
          </div>
        </div>

        {/* Gráfico */}
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dadosSemanais}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis 
                dataKey="dia" 
                stroke="#94a3b8" 
                tick={{ fill: '#94a3b8', fontSize: 12 }}
              />
              <YAxis 
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ 
                  backgroundColor: '#18181b', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px'
                }}
                labelStyle={{ color: '#fff' }}
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === 'vendas' ? 'Vendas' : name === 'reinvestido' ? 'Reinvestido' : 'Lucro'
                ]}
              />
              <Legend 
                formatter={(value) => (
                  <span style={{ color: '#94a3b8' }}>
                    {value === 'vendas' ? 'Vendas' : value === 'reinvestido' ? 'Reinvestido' : 'Lucro'}
                  </span>
                )}
              />
              <Bar dataKey="vendas" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="reinvestido" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="lucro" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cards de resumo geral do dia */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="rounded-lg border border-white/5 bg-white/[0.04]-lg p-4 border border-white/10">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
            <User className="h-4 w-4" />
            Operadores Ativos
          </div>
          <p className="text-2xl font-bold text-foreground">{operadoresAtivos}</p>
          <p className="text-xs text-gray-500">de {funcionarios.length} funcionários</p>
        </div>

        <div className="rounded-lg border border-white/5 bg-white/[0.04]-lg p-4 border border-white/10">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
            <ShoppingCart className="h-4 w-4" />
            Total de Vendas
          </div>
          <p className="text-2xl font-bold text-foreground">{totais.quantidadeVendas}</p>
          <p className="text-xs text-gray-500">vendas no dia</p>
        </div>

        <div className="rounded-lg border border-white/5 bg-white/[0.04]-lg p-4 border border-white/10">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
            <DollarSign className="h-4 w-4" />
            Valor Bruto
          </div>
          <p className="text-2xl font-bold text-blue-400">{formatCurrency(totais.totalVendas)}</p>
          <p className="text-xs text-gray-500">líquido: {formatCurrency(totais.totalLiquido)}</p>
        </div>

        <div className="rounded-lg border border-white/5 bg-white/[0.04]-lg p-4 border border-white/10">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
            <Repeat className="h-4 w-4" />
            Reinvestido
          </div>
          <p className="text-2xl font-bold text-amber-400">{formatCurrency(totais.totalReinvestido)}</p>
          <p className="text-xs text-gray-500">total reinvestido</p>
        </div>

        <div className={`rounded-lg p-4 border ${totais.lucroTotal >= 0 ? "bg-green-500/10 border-green-500/30" : "bg-red-500/10 border-red-500/30"}`}>
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
            <TrendingUp className="h-4 w-4" />
            Lucro Total
          </div>
          <p className={`text-2xl font-bold ${totais.lucroTotal >= 0 ? "text-green-400" : "text-red-400"}`}>
            {formatCurrency(totais.lucroTotal)}
          </p>
          <p className="text-xs text-gray-500">lucro final do dia</p>
        </div>
      </div>

      {/* Lista de operadores */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Funcionários</h3>
        <div className="space-y-3">
          {funcionarios.map((usuario) => (
            <OperadorCard
              key={usuario.id}
              usuario={usuario}
              dados={dadosPorUsuario[usuario.id] || { vendas: [], reinvestimentos: [], creditosBase: 2500 }}
              status={statusOperacoes[usuario.id]}
              historicoUsuario={historicoOperacoes.filter(h => h.usuarioId === usuario.id)}
              dataFiltro={dataFiltro}
              onIniciarOperacoes={() => onIniciarOperacoes(usuario.id, usuario.nome)}
              onEncerrarOperacoes={() => onEncerrarOperacoes(usuario.id, usuario.nome)}
              readOnly={readOnly}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
