import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { normalizeCargo } from "@/lib/cargo-utils";
import {
  appendActivity,
  countActiveUsersTodayBrazil,
  queryActivityEntries,
  readActivityLogState,
  todayYmdBrazil,
} from "@/lib/activity-log-store";
import {
  isActivityAction,
  type ActivityAction,
  ACTIVITY_LOG_PRESET_PRINCIPAL,
} from "@/lib/activity-log-types";
import type { Cargo } from "@/lib/types";

export const runtime = "nodejs";

const CLIENT_FORBIDDEN: ReadonlySet<ActivityAction> = new Set([
  "cadastro",
  "mudanca_cargo",
  "operacao_equipe",
]);

function clientIpFromHeaders(h: Headers): string | null {
  const xff = h.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return h.get("x-real-ip") || null;
}

function requireAdministrador() {
  return auth().then((session) => {
    if (!session?.user?.id) {
      return {
        error: NextResponse.json({ error: "Não autenticado." }, { status: 401 }),
      };
    }
    if (session.user.cargo !== "administrador") {
      return {
        error: NextResponse.json(
          { error: "Apenas administradores." },
          { status: 403 }
        ),
      };
    }
    return { session };
  });
}

/** GET: listagem + resumo “ativos hoje” (admin). */
export async function GET(request: Request) {
  const gate = await requireAdministrador();
  if ("error" in gate) return gate.error;

  const { searchParams } = new URL(request.url);
  const summaryOnly = searchParams.get("summary") === "1";
  const state = await readActivityLogState();
  const today = todayYmdBrazil();
  const { count, userIds } = countActiveUsersTodayBrazil(state, today);

  if (summaryOnly) {
    return NextResponse.json({
      activeTodayCount: count,
      activeTodayUserIds: userIds,
      todayYmd: today,
    });
  }

  const userId = searchParams.get("userId") ?? undefined;
  const action = searchParams.get("action");
  const preset = searchParams.get("preset");
  const fromYmd = searchParams.get("from") ?? undefined;
  const toYmd = searchParams.get("to") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const limit = searchParams.get("limit")
    ? parseInt(searchParams.get("limit")!, 10)
    : 500;

  const actionFilter =
    action && isActivityAction(action) ? (action as ActivityAction) : undefined;
  const actionsIn: ActivityAction[] | undefined =
    preset === "principal" && !actionFilter
      ? [...ACTIVITY_LOG_PRESET_PRINCIPAL]
      : undefined;

  const entries = queryActivityEntries(state, {
    userId: userId || undefined,
    action: actionFilter,
    actionsIn,
    fromYmd: fromYmd || undefined,
    toYmd: toYmd || undefined,
    q: q || undefined,
    limit: Number.isFinite(limit) ? limit : 500,
  });

  const uniqueUsers = new Map<string, { id: string; name: string; email: string }>();
  for (const e of state.entries) {
    if (!uniqueUsers.has(e.userId)) {
      uniqueUsers.set(e.userId, {
        id: e.userId,
        name: e.userName,
        email: e.userEmail,
      });
    }
  }

  return NextResponse.json({
    entries,
    activeTodayCount: count,
    activeTodayUserIds: userIds,
    todayYmd: today,
    users: [...uniqueUsers.values()].sort((a, b) =>
      a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" })
    ),
  });
}

const ADMIN_SUBJECT_ACTIONS: ReadonlySet<ActivityAction> = new Set([
  "inicio_operacoes_admin",
  "fim_operacoes_admin",
]);

interface PostBody {
  action?: string;
  value?: number | null;
  detail?: string | null;
  actorUserId?: string | null;
  actorName?: string | null;
  clientUa?: string | null;
  subjectUserId?: string;
  subjectName?: string;
  subjectEmail?: string;
  subjectCargo?: string;
}

/** POST: registrar atividade do usuário autenticado. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  let body: PostBody;
  try {
    body = (await request.json()) as PostBody;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const actionRaw = body.action;
  if (!isActivityAction(actionRaw)) {
    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  }
  if (CLIENT_FORBIDDEN.has(actionRaw)) {
    return NextResponse.json({ error: "Ação não permitida." }, { status: 403 });
  }

  const ip = clientIpFromHeaders(request.headers);
  const ua =
    (typeof body.clientUa === "string" && body.clientUa) ||
    request.headers.get("user-agent") ||
    null;

  let userId = session.user.id;
  let userName =
    session.user.name?.trim() ||
    session.user.email?.split("@")[0] ||
    "Usuário";
  let userEmail = session.user.email ?? "";
  let cargo = normalizeCargo(session.user.cargo as string | undefined) as Cargo;
  let actorUserId: string | null =
    typeof body.actorUserId === "string" ? body.actorUserId : null;
  let actorName: string | null =
    typeof body.actorName === "string" ? body.actorName : null;

  if (
    session.user.cargo === "administrador" &&
    ADMIN_SUBJECT_ACTIONS.has(actionRaw) &&
    typeof body.subjectUserId === "string" &&
    body.subjectUserId.length > 0
  ) {
    actorUserId = session.user.id;
    actorName =
      session.user.name?.trim() ||
      session.user.email?.split("@")[0] ||
      "Administrador";
    userId = body.subjectUserId;
    userName =
      typeof body.subjectName === "string" && body.subjectName.trim()
        ? body.subjectName.trim()
        : userName;
    userEmail =
      typeof body.subjectEmail === "string" ? body.subjectEmail : "";
    cargo = normalizeCargo(body.subjectCargo) as Cargo;
  }

  await appendActivity({
    action: actionRaw,
    userId,
    userName,
    userEmail,
    cargo,
    ip,
    userAgent: ua,
    value: typeof body.value === "number" ? body.value : null,
    detail: typeof body.detail === "string" ? body.detail : null,
    actorUserId,
    actorName,
  });

  return NextResponse.json({ ok: true });
}
