import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  readMembrosState,
  setMemberCargo,
  listMembersSorted,
} from "@/lib/membros-store";
import { appendActivity } from "@/lib/activity-log-store";
import {
  isCargo,
  normalizeCargo,
  cargoLabel,
} from "@/lib/cargo-utils";
import type { Cargo } from "@/lib/types";

export const runtime = "nodejs";

async function requireGerenteOuAdministrador() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Não autenticado." }, { status: 401 }) };
  }
  const cargo = normalizeCargo(session.user.cargo as string | undefined);
  if (cargo !== "administrador" && cargo !== "gerente") {
    return {
      error: NextResponse.json(
        { error: "Apenas administrador ou gerente pode acessar a equipe." },
        { status: 403 }
      ),
    };
  }
  return { session, cargo };
}

export async function GET() {
  const gate = await requireGerenteOuAdministrador();
  if ("error" in gate) return gate.error;
  const state = await readMembrosState();
  return NextResponse.json({ members: listMembersSorted(state) });
}

export async function PATCH(request: Request) {
  const gate = await requireGerenteOuAdministrador();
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
  const actorCargo = gate.cargo;

  const stateBefore = await readMembrosState();
  const alvo = stateBefore.members[targetUserId];
  const cargoAnterior = alvo ? normalizeCargo(alvo.cargo) : null;

  if (actorCargo === "gerente") {
    if (!alvo) {
      return NextResponse.json({ error: "Membro não encontrado." }, { status: 400 });
    }
    if (cargoAnterior === "administrador") {
      return NextResponse.json(
        { error: "Gerentes não podem alterar administradores." },
        { status: 403 }
      );
    }
    if (newCargo === "administrador") {
      return NextResponse.json(
        { error: "Gerente não pode atribuir o cargo de administrador." },
        { status: 403 }
      );
    }
    const permitidosGerente = new Set<Cargo>(["gerente", "funcionario", "visualizador"]);
    if (!permitidosGerente.has(newCargo)) {
      return NextResponse.json(
        { error: "Cargo não permitido para gerentes." },
        { status: 403 }
      );
    }
  }

  const result = await setMemberCargo({
    targetUserId,
    newCargo,
  });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const actor = gate.session.user;
  const ac = normalizeCargo(actor.cargo as string | undefined);
  const actorNome =
    actor.name?.trim() ||
    (actor.email ? actor.email.split("@")[0] : null) ||
    cargoLabel(ac);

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
