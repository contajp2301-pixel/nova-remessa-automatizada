"use client";

import { useState, useEffect, useMemo, useRef } from "react";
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
import { postLancamentosHub } from "@/lib/hub-sync-client";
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
  const firstHubPollRef = useRef(true);
  const seenNotifIdsRef = useRef<Set<string>>(new Set());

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

  const dadosUsuarioSyncKey = useMemo(() => {
    const id = usuario?.id;
    if (!id) return "";
    return JSON.stringify(dadosPorUsuario[id] ?? null);
  }, [dadosPorUsuario, usuario?.id]);

  const statusSyncPayload = useMemo((): Record<string, StatusOperacao> | null => {
    const id = usuario?.id;
    if (!id || !permissoes) return null;
    if (permissoes.isAdministrador) return statusOperacoes;
    const s = statusOperacoes[id];
    return s ? { [id]: s } : null;
  }, [statusOperacoes, usuario?.id, permissoes]);

  const statusSyncKey = useMemo(() => JSON.stringify(statusSyncPayload), [statusSyncPayload]);

  useEffect(() => {
    if (!permissoes?.isAdministrador) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "default") {
      void Notification.requestPermission();
    }
  }, [permissoes?.isAdministrador]);

  useEffect(() => {
    const id = usuario?.id;
    if (!id || !permissoes) return;
    if (
      !permissoes.canEditVendas &&
      !permissoes.canEditReinvestimentos &&
      !permissoes.canEditCreditosBase
    ) {
      return;
    }
    const slice = dadosPorUsuario[id];
    if (!slice) return;
    const t = setTimeout(() => {
      void postLancamentosHub({ action: "mergeDados", dadosUsuario: slice });
    }, 800);
    return () => clearTimeout(t);
  }, [dadosUsuarioSyncKey, usuario?.id, permissoes]);

  useEffect(() => {
    if (!usuario?.id || !permissoes) return;
    if (statusSyncPayload == null || Object.keys(statusSyncPayload).length === 0) return;
    const payload = statusSyncPayload;
    const t = setTimeout(() => {
      void postLancamentosHub({ action: "mergeStatus", statusOperacoes: payload });
    }, 600);
    return () => clearTimeout(t);
  }, [statusSyncKey, usuario?.id, permissoes, statusSyncPayload]);

  useEffect(() => {
    if (!permissoes?.isAdministrador) {
      firstHubPollRef.current = true;
      seenNotifIdsRef.current = new Set();
      return;
    }
    let cancelled = false;
    const pull = async () => {
      try {
        const r = await fetch("/api/lancamentos/hub");
        if (!r.ok || cancelled) return;
        const hub = (await r.json()) as {
          dadosPorUsuario?: Record<string, DadosUsuario>;
          notificacoes?: Notificacao[];
          statusOperacoes?: Record<string, StatusOperacao>;
          historicoOperacoes?: HistoricoOperacao[];
        };
        if (cancelled) return;
        setDadosPorUsuario(hub.dadosPorUsuario ?? {});
        setNotificacoes(hub.notificacoes ?? []);
        setStatusOperacoes(hub.statusOperacoes ?? {});
        setHistoricoOperacoes(hub.historicoOperacoes ?? []);
        const list = hub.notificacoes ?? [];
        if (firstHubPollRef.current) {
          firstHubPollRef.current = false;
          seenNotifIdsRef.current = new Set(list.map((n) => n.id));
        } else {
          for (const n of list) {
            if (n.lida) continue;
            if (seenNotifIdsRef.current.has(n.id)) continue;
            seenNotifIdsRef.current.add(n.id);
            if (
              typeof window !== "undefined" &&
              "Notification" in window &&
              Notification.permission === "granted"
            ) {
              const titulo =
                n.tipo === "inicio_operacoes"
                  ? "Operador iniciou operações"
                  : "Operador encerrou operações";
              const hora = new Date(n.timestamp).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              });
              new Notification(titulo, {
                body: `${n.usuarioNome} · ${n.data} · ${hora}`,
                tag: n.id,
              });
            }
          }
        }
      } catch {
        /* ignore */
      }
    };
    void pull();
    const interval = setInterval(pull, 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [permissoes?.isAdministrador]);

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
        (d.value === "equipe" && permissoes.canViewEquipeTab) ||
        (d.value === "logs" && permissoes.canViewAuditLogs),
    }));
  }, [permissoes]);

  useEffect(() => {
    if (!permissoes) return;
    if (tab === "operacoes" && !permissoes.canViewOperacoesTab) setTab("vendas");
    if (tab === "equipe" && !permissoes.canViewEquipeTab) setTab("vendas");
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
      void postLancamentosHub({ action: "appendNotificacao", notificacao: novaNotificacao });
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
    setHistoricoOperacoes((prev) => [novoHistorico, ...prev]);
    void postLancamentosHub({ action: "appendHistorico", historico: novoHistorico });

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
      void postLancamentosHub({ action: "appendNotificacao", notificacao: novaNotificacao });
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
    void postLancamentosHub({ action: "appendNotificacao", notificacao: novaNotificacao });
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
    setHistoricoOperacoes((prev) => [novoHistorico, ...prev]);
    void postLancamentosHub({ action: "appendHistorico", historico: novoHistorico });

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
    void postLancamentosHub({ action: "appendNotificacao", notificacao: novaNotificacao });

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

  // Funções de notificações (hub persiste leituras para o painel admin)
  const marcarLida = (id: string) => {
    setNotificacoes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lida: true } : n))
    );
    if (permissoes?.isAdministrador) {
      void postLancamentosHub({ action: "marcarNotificacaoLida", notificacaoId: id });
    }
  };

  const marcarTodasLidas = () => {
    setNotificacoes((prev) => prev.map((n) => ({ ...n, lida: true })));
    if (permissoes?.isAdministrador) {
      void postLancamentosHub({ action: "marcarTodasNotificacoesLidas" });
    }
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
          <PushNotificationSettings usuario={usuario} />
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

          {p.canViewEquipeTab && (
            <TabsContent
              value="equipe"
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
