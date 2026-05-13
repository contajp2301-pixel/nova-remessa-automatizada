import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  readMembrosState,
  setMemberCargo,
  listMembersSorted,
} from "@/lib/membros-store";
import { appendActivity } from "@/lib/activity-log-store";
import { isCargo, normalizeCargo } from "@/lib/cargo-utils";
import type { Cargo } from "@/lib/types";

export const runtime = "nodejs";

async function requireAdministrador() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Não autenticado." }, { status: 401 }) };
  }
  if (session.user.cargo !== "administrador") {
    return {
      error: NextResponse.json({ error: "Apenas administradores." }, { status: 403 }),
    };
  }
  return { session };
}

export async function GET() {
  const gate = await requireAdministrador();
  if ("error" in gate) return gate.error;
  const state = await readMembrosState();
  return NextResponse.json({ members: listMembersSorted(state) });
}

export async function PATCH(request: Request) {
  const gate = await requireAdministrador();
  if ("error" in gate) return gate.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }
  const targetUserId = (body as { userId?: string }).userId;
  const cargoRaw = (body as { cargo?: string }).cargo;
  if (!targetUserId || typeof targetUserId !== "string") {
    return NextResponse.json({ error: "userId obrigatório." }, { status: 400 });
  }
  if (!isCargo(cargoRaw)) {
    return NextResponse.json({ error: "cargo inválido." }, { status: 400 });
  }
  const newCargo = cargoRaw as Cargo;

  const stateBefore = await readMembrosState();
  const alvo = stateBefore.members[targetUserId];
  const cargoAnterior = alvo ? normalizeCargo(alvo.cargo) : null;

  const result = await setMemberCargo({
    targetUserId,
    newCargo,
  });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const actor = gate.session.user;
  const actorNome =
    actor.name?.trim() ||
    (actor.email ? actor.email.split("@")[0] : null) ||
    "Administrador";

  await appendActivity({
    action: "mudanca_cargo",
    userId: targetUserId,
    userName: alvo?.name?.trim() || alvo?.email?.split("@")[0] || "Membro",
    userEmail: alvo?.email ?? "",
    cargo: newCargo,
    detail: JSON.stringify({ de: cargoAnterior, para: newCargo }),
    actorUserId: actor.id ?? null,
    actorName: actorNome,
    skipThrottle: true,
  }).catch(() => {});

  const state = await readMembrosState();
  return NextResponse.json({ members: listMembersSorted(state) });
}
