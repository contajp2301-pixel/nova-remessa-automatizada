"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent } from "@/components/ui/tabs";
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
import { DashboardNav, dashboardNavItems } from "@/components/dashboard-nav";
import { GerenciarEquipePanel } from "@/components/gerenciar-equipe-panel";
import { AdminLogsPanel } from "@/components/admin-logs-panel";
import { MobileWorkspaceDrawer } from "@/components/mobile-workspace-drawer";
import type { Venda, Reinvestimento, DadosUsuario, Notificacao, StatusOperacao, HistoricoOperacao } from "@/lib/types";
import { postUserActivity } from "@/lib/client-activity";
import { format } from "date-fns";

function AppContent() {
  const router = useRouter();
  const { usuario, sessionStatus, permissoes } = useAuth();
  const [tab, setTab] = useState("vendas");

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

  const navItems = useMemo(() => {
    if (!permissoes) return [];
    const defs = dashboardNavItems();
    return defs.map((d) => ({
      ...d,
      show:
        d.value === "vendas" ||
        d.value === "reinvestimentos" ||
        d.value === "resumo" ||
        (d.value === "operacoes" && permissoes.canViewOperacoesTab) ||
        (d.value === "membros" && permissoes.canManageMembros) ||
        (d.value === "logs" && permissoes.canViewAuditLogs),
    }));
  }, [permissoes]);

  useEffect(() => {
    if (!permissoes) return;
    if (tab === "operacoes" && !permissoes.canViewOperacoesTab) setTab("vendas");
    if (tab === "membros" && !permissoes.canManageMembros) setTab("vendas");
    if (tab === "logs" && !permissoes.canViewAuditLogs) setTab("vendas");
  }, [tab, permissoes]);

  useEffect(() => {
    if (!usuario?.id) return;
    postUserActivity({ action: "acesso_dashboard" });
  }, [usuario?.id]);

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

    postUserActivity({
      action: "inicio_operacoes",
      detail: JSON.stringify({ data: hoje }),
    });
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

    postUserActivity({
      action: "fim_operacoes",
      value: lucroFinal,
      detail: JSON.stringify({
        data: hoje,
        quantidadeVendas: vendasHoje.length,
        quantidadeReinvestimentos: reinvestimentosHoje.length,
        totalVendas: totalVendasDia,
        totalReinvestido: totalReinvestidoDia,
      }),
    });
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
    postUserActivity({
      action: "inicio_operacoes_admin",
      subjectUserId: usuarioId,
      subjectName: usuarioNome,
      subjectEmail: "",
      subjectCargo: "funcionario",
      detail: JSON.stringify({ data: hoje }),
    });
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

    postUserActivity({
      action: "fim_operacoes_admin",
      subjectUserId: usuarioId,
      subjectName: usuarioNome,
      subjectEmail: "",
      subjectCargo: "funcionario",
      value: lucroFinalUsuario,
      detail: JSON.stringify({
        data: hoje,
        quantidadeVendas: vendasHojeUsuario.length,
        quantidadeReinvestimentos: reinvestimentosHojeUsuario.length,
        totalVendas: totalVendasUsuario,
        totalReinvestido: totalReinvestidoUsuario,
      }),
    });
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
  const p = permissoes!;

  const headerTools = (
    <>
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
      {p.canViewNotificacoesEquipe && (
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
    </>
  );

  return (
    <main className="min-h-screen bg-background text-foreground antialiased pb-28 md:pb-12">
      <div className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
        <header className="mb-8 rounded-2xl border border-white/[0.08] bg-card/40 p-5 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-6 lg:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <UserHeader />
            <div className="hidden shrink-0 flex-wrap items-center justify-end gap-3 lg:flex">
              {headerTools}
            </div>
            {(isFuncionario || p.canViewNotificacoesEquipe) && (
              <div className="flex justify-end lg:hidden">
                <MobileWorkspaceDrawer>{headerTools}</MobileWorkspaceDrawer>
              </div>
            )}
          </div>
        </header>

        {p.canViewPainelAdminResumo && (
          <AdminPanel dadosPorUsuario={dadosPorUsuario} />
        )}

        {precisaIniciarOperacoes && (
          <div className="mb-8 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/12 via-amber-500/8 to-transparent p-5 shadow-lg shadow-amber-900/10 md:p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-amber-500/20 p-2">
                <svg
                  className="h-6 w-6 text-amber-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-amber-400">
                  Operações não iniciadas
                </h3>
                <p className="text-sm text-amber-400/80">
                  Clique em &quot;Iniciar Operações&quot; para começar a registrar
                  suas vendas e reinvestimentos do dia.
                </p>
              </div>
            </div>
          </div>
        )}

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <DashboardNav items={navItems} active={tab} onSelect={setTab} />

          <TabsContent
            value="vendas"
            className="tab-panel-enter mt-2 focus-visible:outline-none md:mt-4"
          >
            <VendasTab
              vendas={vendas}
              setVendas={setVendas}
              totalReinvestido={totalReinvestido}
              creditosBase={creditosBase}
              setCreditosBase={setCreditosBase}
              creditosUsados={creditosUsados}
              creditosDisponiveis={creditosDisponiveis}
              disabled={precisaIniciarOperacoes}
              readOnly={!p.canEditVendas}
              onCreditosSalvos={(novo, anterior) => {
                postUserActivity({
                  action: "creditos_alterados",
                  value: novo,
                  detail: JSON.stringify({ anterior, novo }),
                });
              }}
            />
          </TabsContent>

          <TabsContent
            value="reinvestimentos"
            className="tab-panel-enter mt-2 focus-visible:outline-none md:mt-4"
          >
            <ReinvestimentosTab
              reinvestimentos={reinvestimentos}
              setReinvestimentos={setReinvestimentos}
              disabled={precisaIniciarOperacoes}
              readOnly={!p.canEditReinvestimentos}
            />
          </TabsContent>

          <TabsContent
            value="resumo"
            className="tab-panel-enter mt-2 focus-visible:outline-none md:mt-4"
          >
            <ResumoLucroTab vendas={vendas} reinvestimentos={reinvestimentos} />
          </TabsContent>

          {p.canViewOperacoesTab && (
            <TabsContent
              value="operacoes"
              className="tab-panel-enter mt-2 focus-visible:outline-none md:mt-4"
            >
              <OperacoesTab
                dadosPorUsuario={dadosPorUsuario}
                statusOperacoes={statusOperacoes}
                historicoOperacoes={historicoOperacoes}
                onIniciarOperacoes={iniciarOperacoesAdmin}
                onEncerrarOperacoes={encerrarOperacoesAdmin}
                readOnly={!p.canManageOperacoesEquipe}
              />
            </TabsContent>
          )}

          {p.canManageMembros && (
            <TabsContent
              value="membros"
              className="tab-panel-enter mt-2 focus-visible:outline-none md:mt-4"
            >
              <GerenciarEquipePanel />
            </TabsContent>
          )}

          {p.canViewAuditLogs && (
            <TabsContent
              value="logs"
              className="tab-panel-enter mt-2 focus-visible:outline-none md:mt-4"
            >
              <AdminLogsPanel />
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
