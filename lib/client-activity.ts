import type { ActivityAction } from "@/lib/activity-log-types";

export interface PostActivityPayload {
  action: ActivityAction;
  value?: number | null;
  detail?: string | null;
  actorUserId?: string | null;
  actorName?: string | null;
  /** Só para administrador em ações de equipe (ex.: início/fim operações alheias). */
  subjectUserId?: string;
  subjectName?: string;
  subjectEmail?: string;
  subjectCargo?: string;
}

/** Envia atividade ao servidor (ignora falhas de rede). */
export function postUserActivity(payload: PostActivityPayload): void {
  const clientUa =
    typeof navigator !== "undefined" ? navigator.userAgent : undefined;
  void fetch("/api/activity", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, clientUa }),
  }).catch(() => {});
}

/** Logout com keepalive (melhor esforço antes de sair). */
export function postLogoutActivity(): void {
  const clientUa =
    typeof navigator !== "undefined" ? navigator.userAgent : undefined;
  void fetch("/api/activity", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "logout", clientUa }),
    keepalive: true,
  }).catch(() => {});
}
