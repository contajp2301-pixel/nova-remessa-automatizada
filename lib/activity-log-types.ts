import type { Cargo } from "@/lib/types";

/** Tipos de evento auditável (admin). */
export type ActivityAction =
  | "cadastro"
  | "login"
  | "logout"
  | "acesso_dashboard"
  | "inicio_operacoes"
  | "fim_operacoes"
  | "inicio_operacoes_admin"
  | "fim_operacoes_admin"
  | "nova_venda"
  | "venda_alteracao"
  | "venda_exclusao"
  | "novo_reinvestimento"
  | "reinvestimento_alteracao"
  | "reinvestimento_exclusao"
  | "mudanca_cargo"
  | "creditos_alterados"
  | "operacao_equipe";

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  action: ActivityAction;
  userId: string;
  userName: string;
  userEmail: string;
  cargo: Cargo;
  ip: string | null;
  userAgent: string | null;
  value: number | null;
  detail: string | null;
  actorUserId: string | null;
  actorName: string | null;
}

/** Eventos exibidos por padrão na aba Logs (operacional). */
export const ACTIVITY_LOG_PRESET_PRINCIPAL: readonly ActivityAction[] = [
  "cadastro",
  "login",
  "inicio_operacoes",
  "inicio_operacoes_admin",
  "fim_operacoes",
  "fim_operacoes_admin",
  "nova_venda",
  "venda_alteracao",
  "venda_exclusao",
  "novo_reinvestimento",
  "reinvestimento_alteracao",
  "reinvestimento_exclusao",
  "mudanca_cargo",
  "operacao_equipe",
];

export const ACTIVITY_ACTION_LABELS: Record<ActivityAction, string> = {
  cadastro: "Novo cadastro / primeiro acesso",
  login: "Login",
  logout: "Logout",
  acesso_dashboard: "Acesso ao dashboard",
  inicio_operacoes: "Início de operações",
  fim_operacoes: "Encerramento de operações",
  inicio_operacoes_admin: "Início de operações (admin)",
  fim_operacoes_admin: "Encerramento de operações (admin)",
  nova_venda: "Nova venda",
  venda_alteracao: "Venda alterada",
  venda_exclusao: "Venda excluída",
  novo_reinvestimento: "Novo reinvestimento",
  reinvestimento_alteracao: "Reinvestimento alterado",
  reinvestimento_exclusao: "Reinvestimento excluído",
  mudanca_cargo: "Mudança de cargo",
  creditos_alterados: "Créditos base alterados",
  operacao_equipe: "Operações da equipe (início/fim)",
};

/** Ações que contam como “ativo hoje” (fuso America/Sao_Paulo). */
export const ACTIVITY_ACTIONS_ACTIVE_TODAY: ReadonlySet<ActivityAction> =
  new Set([
    "cadastro",
    "login",
    "logout",
    "acesso_dashboard",
    "inicio_operacoes",
    "fim_operacoes",
    "inicio_operacoes_admin",
    "fim_operacoes_admin",
    "nova_venda",
    "venda_alteracao",
    "venda_exclusao",
    "novo_reinvestimento",
    "reinvestimento_alteracao",
    "reinvestimento_exclusao",
    "mudanca_cargo",
    "creditos_alterados",
    "operacao_equipe",
  ]);

export function isActivityAction(v: unknown): v is ActivityAction {
  return typeof v === "string" && v in ACTIVITY_ACTION_LABELS;
}
