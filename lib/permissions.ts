import type { Cargo } from "@/lib/types";

export interface PermissoesUsuario {
  /** Acesso total (inclui painel admin, operações com controle, membros). */
  isAdministrador: boolean;
  /** Relatórios + aba operações (somente leitura na equipe). */
  isGerente: boolean;
  isFuncionario: boolean;
  isVisualizador: boolean;
  canEditVendas: boolean;
  canEditReinvestimentos: boolean;
  canEditCreditosBase: boolean;
  canViewResumo: boolean;
  canViewOperacoesTab: boolean;
  canManageOperacoesEquipe: boolean;
  canViewPainelAdminResumo: boolean;
  /** Logs de auditoria e atividade (somente administrador). */
  canViewAuditLogs: boolean;
  /** Aba Equipe: listar membros e alterar cargos (admin + gerente, com regras no servidor). */
  canViewEquipeTab: boolean;
  canViewNotificacoesEquipe: boolean;
  precisaFluxoOperacoesDia: boolean;
}

export function permissoesPorCargo(cargo: Cargo): PermissoesUsuario {
  const isAdministrador = cargo === "administrador";
  const isGerente = cargo === "gerente";
  const isFuncionario = cargo === "funcionario";
  const isVisualizador = cargo === "visualizador";

  return {
    isAdministrador,
    isGerente,
    isFuncionario,
    isVisualizador,
    canEditVendas: isAdministrador || isFuncionario,
    canEditReinvestimentos: isAdministrador || isFuncionario,
    canEditCreditosBase: isAdministrador || isFuncionario,
    canViewResumo: true,
    canViewOperacoesTab: isAdministrador || isGerente,
    canManageOperacoesEquipe: isAdministrador,
    canViewPainelAdminResumo: isAdministrador,
    canViewAuditLogs: isAdministrador,
    canViewEquipeTab: isAdministrador || isGerente,
    canViewNotificacoesEquipe: isAdministrador || isGerente,
    precisaFluxoOperacoesDia: isFuncionario,
  };
}
