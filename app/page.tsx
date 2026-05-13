"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VendasTab } from "@/components/vendas-tab";
import { ReinvestimentosTab } from "@/components/reinvestimentos-tab";
import { ResumoLucroTab } from "@/components/resumo-lucro-tab";
import { OperacoesTab } from "@/components/operacoes-tab";
import { UserHeader } from "@/components/user-header";
import { AdminPanel } from "@/components/admin-panel";
import { NotificationsPanel } from "@/components/notifications-panel";
import { OperationsControl } from "@/components/operations-control";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import { PushNotificationSettings } from "@/components/push-notification-settings";
import { Spinner } from "@/components/ui/spinner";
import type { Venda, Reinvestimento, DadosUsuario, Notificacao, StatusOperacao, HistoricoOperacao } from "@/lib/types";
import { format } from "date-fns";

function AppContent() {
  const router = useRouter();
  const { usuario, isAdmin, sessionStatus } = useAuth();

  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.replace("/login");
    }
  }, [sessionStatus, router]);
  const [dadosPorUsuario, setDadosPorUsuario] = useState<Record<string, DadosUsuario>>({});
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [statusOperacoes, setStatusOperacoes] = useState<Record<string, StatusOperacao>>({});
  const [historicoOperacoes, setHistoricoOperacoes] = useState<HistoricoOperacao[]>([]);
  const [pushSubscription, setPushSubscription] = useState<PushSubscription | null>(null);

  const hoje = format(new Date(), "yyyy-MM-dd");

  // Carregar dados do localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("dadosPorUsuario");
    if (savedData) {
      setDadosPorUsuario(JSON.parse(savedData));
    }

    const savedNotificacoes = localStorage.getItem("notificacoes");
    if (savedNotificacoes) {
      setNotificacoes(JSON.parse(savedNotificacoes));
    }

    const savedStatus = localStorage.getItem("statusOperacoes");
    if (savedStatus) {
      setStatusOperacoes(JSON.parse(savedStatus));
    }

    const savedHistorico = localStorage.getItem("historicoOperacoes");
    if (savedHistorico) {
      setHistoricoOperacoes(JSON.parse(savedHistorico));
    }
  }, []);

  // Salvar dados no localStorage
  useEffect(() => {
    if (Object.keys(dadosPorUsuario).length > 0) {
      localStorage.setItem("dadosPorUsuario", JSON.stringify(dadosPorUsuario));
    }
  }, [dadosPorUsuario]);

  useEffect(() => {
    if (notificacoes.length > 0) {
      localStorage.setItem("notificacoes", JSON.stringify(notificacoes));
    }
  }, [notificacoes]);

  useEffect(() => {
    if (Object.keys(statusOperacoes).length > 0) {
      localStorage.setItem("statusOperacoes", JSON.stringify(statusOperacoes));
    }
  }, [statusOperacoes]);

  useEffect(() => {
    if (historicoOperacoes.length > 0) {
      localStorage.setItem("historicoOperacoes", JSON.stringify(historicoOperacoes));
    }
  }, [historicoOperacoes]);

  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen bg-[#0f1419] flex items-center justify-center">
        <div className="text-center">
          <Spinner className="w-10 h-10 text-[#3b82f6] mx-auto mb-4" />
          <p className="text-gray-400">Carregando sessão...</p>
        </div>
      </div>
    );
  }

  if (sessionStatus === "unauthenticated" || !usuario) {
    return (
      <div className="min-h-screen bg-[#0f1419] flex items-center justify-center">
        <div className="text-center">
          <Spinner className="w-10 h-10 text-[#3b82f6] mx-auto mb-4" />
          <p className="text-gray-400">Redirecionando...</p>
        </div>
      </div>
    );
  }

  // Dados do usuário atual
  const dadosUsuario = dadosPorUsuario[usuario.id] || {
    vendas: [],
    reinvestimentos: [],
    creditosBase: 2500,
  };

  const vendas = dadosUsuario.vendas;
  const reinvestimentos = dadosUsuario.reinvestimentos;
  const creditosBase = dadosUsuario.creditosBase;

  // Status das operações do usuário atual
  const statusAtual = statusOperacoes[usuario.id];
  const operacoesAtivas = statusAtual?.ativo || false;

  // Calcular totais do dia (apenas do usuário atual)
  const vendasHoje = vendas.filter((v) => v.dataVenda === hoje);
  const reinvestimentosHoje = reinvestimentos.filter((r) => r.data === hoje);
  const totalVendasDia = vendasHoje.reduce((acc, v) => acc + v.valorTotal, 0);
  const totalReinvestidoDia = reinvestimentosHoje.reduce((acc, r) => acc + r.valor, 0);

  // Funções para atualizar dados do usuário atual
  const setVendas = (update: Venda[] | ((prev: Venda[]) => Venda[])) => {
    setDadosPorUsuario((prev) => {
      const currentData = prev[usuario.id] || { vendas: [], reinvestimentos: [], creditosBase: 2500 };
      const newVendas = typeof update === "function" ? update(currentData.vendas) : update;
      const vendasComUsuario = newVendas.map((v) => ({
        ...v,
        usuarioId: usuario.id,
        usuarioNome: usuario.nome,
      }));
      return {
        ...prev,
        [usuario.id]: {
          ...currentData,
          vendas: vendasComUsuario,
        },
      };
    });
  };

  const setReinvestimentos = (update: Reinvestimento[] | ((prev: Reinvestimento[]) => Reinvestimento[])) => {
    setDadosPorUsuario((prev) => {
      const currentData = prev[usuario.id] || { vendas: [], reinvestimentos: [], creditosBase: 2500 };
      const newReinvestimentos = typeof update === "function" ? update(currentData.reinvestimentos) : update;
      const reinvestimentosComUsuario = newReinvestimentos.map((r) => ({
        ...r,
        usuarioId: usuario.id,
        usuarioNome: usuario.nome,
      }));
      return {
        ...prev,
        [usuario.id]: {
          ...currentData,
          reinvestimentos: reinvestimentosComUsuario,
        },
      };
    });
  };

  const setCreditosBase = (update: number | ((prev: number) => number)) => {
    setDadosPorUsuario((prev) => {
      const currentData = prev[usuario.id] || { vendas: [], reinvestimentos: [], creditosBase: 2500 };
      const newCreditos = typeof update === "function" ? update(currentData.creditosBase) : update;
      return {
        ...prev,
        [usuario.id]: {
          ...currentData,
          creditosBase: newCreditos,
        },
      };
    });
  };

  // Função para enviar push notification
  const enviarPushNotification = async (title: string, body: string, tag: string) => {
    if (!pushSubscription) return;
    
    try {
      await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: pushSubscription.toJSON(),
          title,
          body,
          tag,
          url: '/'
        })
      });
    } catch (error) {
      console.error('Erro ao enviar push notification:', error);
    }
  };

  // Funções de operações
  const iniciarOperacoes = () => {
    const timestamp = new Date().toISOString();
    
    setStatusOperacoes((prev) => ({
      ...prev,
      [usuario.id]: {
        usuarioId: usuario.id,
        ativo: true,
        inicioTimestamp: timestamp,
      },
    }));

    // Criar notificação de início (apenas para funcionários)
    if (usuario.cargo === "funcionario") {
      const novaNotificacao: Notificacao = {
        id: `notif-${Date.now()}`,
        tipo: "inicio_operacoes",
        usuarioId: usuario.id,
        usuarioNome: usuario.nome,
        cargo: usuario.cargo,
        timestamp,
        data: hoje,
        lida: false,
      };
      setNotificacoes((prev) => [novaNotificacao, ...prev]);
      
      // Enviar push notification
      enviarPushNotification(
        'Operações Iniciadas',
        `${usuario.nome} iniciou as operações do dia.`,
        'inicio-operacoes'
      );
    }
  };

  const encerrarOperacoes = () => {
    const timestamp = new Date().toISOString();
    const inicioTimestamp = statusAtual?.inicioTimestamp || timestamp;
    const lucroFinal = totalVendasDia * 0.7 - totalReinvestidoDia;
    
    // Salvar no histórico
    const novoHistorico: HistoricoOperacao = {
      id: `hist-${Date.now()}`,
      usuarioId: usuario.id,
      usuarioNome: usuario.nome,
      data: hoje,
      inicioTimestamp,
      fimTimestamp: timestamp,
      vendas: [...vendasHoje],
      reinvestimentos: [...reinvestimentosHoje],
      totalVendas: totalVendasDia,
      quantidadeVendas: vendasHoje.length,
      totalReinvestido: totalReinvestidoDia,
      quantidadeReinvestimentos: reinvestimentosHoje.length,
      lucroFinal,
    };
    setHistoricoOperacoes((prev) => [...prev, novoHistorico]);
    
    setStatusOperacoes((prev) => ({
      ...prev,
      [usuario.id]: {
        usuarioId: usuario.id,
        ativo: false,
        inicioTimestamp: undefined,
      },
    }));

    // Criar notificação de encerramento (apenas para funcionários)
    if (usuario.cargo === "funcionario") {
      const novaNotificacao: Notificacao = {
        id: `notif-${Date.now()}`,
        tipo: "fim_operacoes",
        usuarioId: usuario.id,
        usuarioNome: usuario.nome,
        cargo: usuario.cargo,
        timestamp,
        data: hoje,
        totalVendas: totalVendasDia,
        quantidadeVendas: vendasHoje.length,
        totalReinvestido: totalReinvestidoDia,
        quantidadeReinvestimentos: reinvestimentosHoje.length,
        lucroFinal,
        lida: false,
      };
      setNotificacoes((prev) => [novaNotificacao, ...prev]);
      
      // Enviar push notification com resumo
      const lucroFormatado = lucroFinal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
      const vendasFormatado = totalVendasDia.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
      enviarPushNotification(
        'Operações Encerradas',
        `${usuario.nome} encerrou o dia: ${vendasHoje.length} vendas (${vendasFormatado}) | Lucro: ${lucroFormatado}`,
        'fim-operacoes'
      );
    }
  };

  // Funções de admin para controlar operações de outros usuários
  const iniciarOperacoesAdmin = (usuarioId: string, usuarioNome: string) => {
    const timestamp = new Date().toISOString();
    
    setStatusOperacoes((prev) => ({
      ...prev,
      [usuarioId]: {
        usuarioId,
        ativo: true,
        inicioTimestamp: timestamp,
      },
    }));

    // Criar notificação
    const novaNotificacao: Notificacao = {
      id: `notif-${Date.now()}`,
      tipo: "inicio_operacoes",
      usuarioId,
      usuarioNome,
      cargo: "funcionario",
      timestamp,
      data: hoje,
      lida: false,
    };
    setNotificacoes((prev) => [novaNotificacao, ...prev]);
  };

  const encerrarOperacoesAdmin = (usuarioId: string, usuarioNome: string) => {
    const timestamp = new Date().toISOString();
    const statusUsuario = statusOperacoes[usuarioId];
    const dadosUsuarioAlvo = dadosPorUsuario[usuarioId] || { vendas: [], reinvestimentos: [], creditosBase: 2500 };
    
    const vendasHojeUsuario = dadosUsuarioAlvo.vendas.filter((v) => v.dataVenda === hoje);
    const reinvestimentosHojeUsuario = dadosUsuarioAlvo.reinvestimentos.filter((r) => r.data === hoje);
    const totalVendasUsuario = vendasHojeUsuario.reduce((acc, v) => acc + v.valorTotal, 0);
    const totalReinvestidoUsuario = reinvestimentosHojeUsuario.reduce((acc, r) => acc + r.valor, 0);
    const lucroFinalUsuario = totalVendasUsuario * 0.7 - totalReinvestidoUsuario;
    
    // Salvar no histórico
    const novoHistorico: HistoricoOperacao = {
      id: `hist-${Date.now()}`,
      usuarioId,
      usuarioNome,
      data: hoje,
      inicioTimestamp: statusUsuario?.inicioTimestamp || timestamp,
      fimTimestamp: timestamp,
      vendas: [...vendasHojeUsuario],
      reinvestimentos: [...reinvestimentosHojeUsuario],
      totalVendas: totalVendasUsuario,
      quantidadeVendas: vendasHojeUsuario.length,
      totalReinvestido: totalReinvestidoUsuario,
      quantidadeReinvestimentos: reinvestimentosHojeUsuario.length,
      lucroFinal: lucroFinalUsuario,
    };
    setHistoricoOperacoes((prev) => [...prev, novoHistorico]);
    
    setStatusOperacoes((prev) => ({
      ...prev,
      [usuarioId]: {
        usuarioId,
        ativo: false,
        inicioTimestamp: undefined,
      },
    }));

    // Criar notificação
    const novaNotificacao: Notificacao = {
      id: `notif-${Date.now()}`,
      tipo: "fim_operacoes",
      usuarioId,
      usuarioNome,
      cargo: "funcionario",
      timestamp,
      data: hoje,
      totalVendas: totalVendasUsuario,
      quantidadeVendas: vendasHojeUsuario.length,
      totalReinvestido: totalReinvestidoUsuario,
      quantidadeReinvestimentos: reinvestimentosHojeUsuario.length,
      lucroFinal: lucroFinalUsuario,
      lida: false,
    };
    setNotificacoes((prev) => [novaNotificacao, ...prev]);
    
    // Enviar push notification
    const lucroFormatado = lucroFinalUsuario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const vendasFormatado = totalVendasUsuario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    enviarPushNotification(
      'Operações Encerradas',
      `${usuarioNome} encerrou o dia: ${vendasHojeUsuario.length} vendas (${vendasFormatado}) | Lucro: ${lucroFormatado}`,
      'fim-operacoes'
    );
  };

  // Funções de notificações
  const marcarLida = (id: string) => {
    setNotificacoes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lida: true } : n))
    );
  };

  const marcarTodasLidas = () => {
    setNotificacoes((prev) => prev.map((n) => ({ ...n, lida: true })));
  };

  // Cálculos
  const totalReinvestido = reinvestimentos.reduce((acc, r) => acc + r.valor, 0);
  const creditosUsados = vendas.length * 10;
  const creditosDisponiveis = creditosBase - creditosUsados;

  // Verificar se o funcionário precisa iniciar operações
  const isFuncionario = usuario.cargo === "funcionario";
  const precisaIniciarOperacoes = isFuncionario && !operacoesAtivas;

  return (
    <main className="min-h-screen bg-[#0f1419] text-white p-4 md:p-6">
      <div className="max-w-[1400px] mx-auto">
        {/* Header com notificações */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1">
            <UserHeader />
          </div>
          
          {/* Controles do lado direito */}
          <div className="flex items-center gap-3">
            {/* Botão de operações (apenas para funcionários) */}
            {isFuncionario && (
              <OperationsControl
                operacoesAtivas={operacoesAtivas}
                inicioTimestamp={statusAtual?.inicioTimestamp}
                totalVendasDia={totalVendasDia}
                quantidadeVendasDia={vendasHoje.length}
                totalReinvestidoDia={totalReinvestidoDia}
                onIniciarOperacoes={iniciarOperacoes}
                onEncerrarOperacoes={encerrarOperacoes}
              />
            )}
            
            {/* Painel de notificações (apenas para admin/moderador) */}
            {(isAdmin || usuario.cargo === "moderador") && (
              <>
                <PushNotificationSettings 
                  usuario={usuario}
                  onSubscriptionChange={setPushSubscription}
                />
                <NotificationsPanel
                  notificacoes={notificacoes}
                  onMarcarLida={marcarLida}
                  onMarcarTodasLidas={marcarTodasLidas}
                />
              </>
            )}
          </div>
        </div>
        
        {/* Painel Admin - só aparece para administradores */}
        {isAdmin && <AdminPanel dadosPorUsuario={dadosPorUsuario} />}

        {/* Aviso para funcionários que não iniciaram operações */}
        {precisaIniciarOperacoes && (
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <svg className="h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-amber-400 font-semibold">Operações não iniciadas</h3>
                <p className="text-amber-400/70 text-sm">
                  Clique em &quot;Iniciar Operações&quot; para começar a registrar suas vendas e reinvestimentos do dia.
                </p>
              </div>
            </div>
          </div>
        )}

        <Tabs defaultValue="vendas" className="w-full">
          <TabsList className={`grid w-full ${isAdmin ? "grid-cols-4" : "grid-cols-3"} bg-[#1a2332] rounded-lg p-1 mb-6`}>
            <TabsTrigger 
              value="vendas" 
              className="data-[state=active]:bg-[#3b82f6] data-[state=active]:text-white text-gray-400 rounded-md transition-all"
            >
              Vendas
            </TabsTrigger>
            <TabsTrigger 
              value="reinvestimentos"
              className="data-[state=active]:bg-[#3b82f6] data-[state=active]:text-white text-gray-400 rounded-md transition-all"
            >
              Reinvestimentos
            </TabsTrigger>
            <TabsTrigger 
              value="resumo"
              className="data-[state=active]:bg-[#3b82f6] data-[state=active]:text-white text-gray-400 rounded-md transition-all"
            >
              Resumo de Lucro
            </TabsTrigger>
            {isAdmin && (
              <TabsTrigger 
                value="operacoes"
                className="data-[state=active]:bg-[#0ea5a5] data-[state=active]:text-white text-gray-400 rounded-md transition-all"
              >
                Operações
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="vendas" className="mt-0">
            <VendasTab 
              vendas={vendas} 
              setVendas={setVendas} 
              totalReinvestido={totalReinvestido}
              creditosBase={creditosBase}
              setCreditosBase={setCreditosBase}
              creditosUsados={creditosUsados}
              creditosDisponiveis={creditosDisponiveis}
              disabled={precisaIniciarOperacoes}
            />
          </TabsContent>

          <TabsContent value="reinvestimentos" className="mt-0">
            <ReinvestimentosTab 
              reinvestimentos={reinvestimentos} 
              setReinvestimentos={setReinvestimentos}
              disabled={precisaIniciarOperacoes}
            />
          </TabsContent>

          <TabsContent value="resumo" className="mt-0">
            <ResumoLucroTab 
              vendas={vendas} 
              reinvestimentos={reinvestimentos} 
            />
          </TabsContent>

          {isAdmin && (
            <TabsContent value="operacoes" className="mt-0">
              <OperacoesTab 
                dadosPorUsuario={dadosPorUsuario}
                statusOperacoes={statusOperacoes}
                historicoOperacoes={historicoOperacoes}
                onIniciarOperacoes={iniciarOperacoesAdmin}
                onEncerrarOperacoes={encerrarOperacoesAdmin}
              />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
