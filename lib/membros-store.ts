import type { Cargo } from "@/lib/types";
import { normalizeCargo, isCargo } from "@/lib/cargo-utils";
import { appendActivity } from "@/lib/activity-log-store";

const BLOB_STORE_NAME = "controle-vendas-membros";
const BLOB_KEY = "membros-state-v1";

export interface MembroPersistido {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  cargo: Cargo;
  updatedAt: string;
}

export interface MembrosState {
  members: Record<string, MembroPersistido>;
}

function emptyState(): MembrosState {
  return { members: {} };
}

function migrateState(raw: unknown): MembrosState {
  if (!raw || typeof raw !== "object" || !("members" in raw)) {
    return emptyState();
  }
  const members: Record<string, MembroPersistido> = {};
  const m = (raw as MembrosState).members;
  for (const [id, row] of Object.entries(m)) {
    if (!row || typeof row !== "object") continue;
    const email = typeof row.email === "string" ? row.email : "";
    const cargoRaw = "cargo" in row ? (row as { cargo?: string }).cargo : undefined;
    const cargo = normalizeCargo(cargoRaw);
    members[id] = {
      id,
      email,
      name: typeof row.name === "string" ? row.name : null,
      image: typeof row.image === "string" ? row.image : null,
      cargo,
      updatedAt:
        typeof row.updatedAt === "string"
          ? row.updatedAt
          : new Date().toISOString(),
    };
  }
  return { members };
}

function bootstrapCargoFromEnv(email: string | null | undefined): Cargo {
  if (!email) return "funcionario";
  const lower = email.toLowerCase();
  const admins = (process.env.AUTH_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (admins.includes(lower)) return "administrador";
  const mods = (process.env.AUTH_MODERATOR_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const gerentes = (process.env.AUTH_GERENTE_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (mods.includes(lower) || gerentes.includes(lower)) return "gerente";
  return "funcionario";
}

async function readFromBlobIfAvailable(): Promise<MembrosState | undefined> {
  try {
    const { getDeployStore } = await import("@netlify/blobs");
    const store = getDeployStore({ name: BLOB_STORE_NAME });
    const json = await store.get(BLOB_KEY, { type: "json" });
    return migrateState(json ?? {});
  } catch {
    return undefined;
  }
}

async function readFromFile(): Promise<MembrosState | null> {
  try {
    const fs = await import("fs/promises");
    const path = await import("path");
    const file = path.join(process.cwd(), "data", "membros-state.json");
    const raw = await fs.readFile(file, "utf-8");
    return migrateState(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeToFile(state: MembrosState): Promise<void> {
  const fs = await import("fs/promises");
  const path = await import("path");
  const dir = path.join(process.cwd(), "data");
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "membros-state.json");
  await fs.writeFile(file, JSON.stringify(state, null, 2), "utf-8");
}

async function writeToBlob(state: MembrosState): Promise<boolean> {
  try {
    const { getDeployStore } = await import("@netlify/blobs");
    const store = getDeployStore({ name: BLOB_STORE_NAME });
    await store.setJSON(BLOB_KEY, state);
    return true;
  } catch {
    return false;
  }
}

export async function readMembrosState(): Promise<MembrosState> {
  const fromBlob = await readFromBlobIfAvailable();
  if (fromBlob !== undefined) return fromBlob;
  const file = await readFromFile();
  if (file) return file;
  return emptyState();
}

export async function writeMembrosState(state: MembrosState): Promise<void> {
  const ok = await writeToBlob(state);
  if (ok) return;
  await writeToFile(state);
}

/** Cargo efetivo após persistência + listas de ambiente para novos usuários. */
export async function getEffectiveCargo(
  userId: string | undefined,
  email: string | null | undefined
): Promise<Cargo> {
  if (!userId) return bootstrapCargoFromEnv(email);
  const state = await readMembrosState();
  const stored = state.members[userId];
  if (stored && isCargo(stored.cargo)) {
    return normalizeCargo(stored.cargo);
  }
  return bootstrapCargoFromEnv(email);
}

export async function upsertMemberOnSignIn(user: {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
}): Promise<void> {
  const state = await readMembrosState();
  const now = new Date().toISOString();
  const email = user.email ?? "";
  const existing = state.members[user.id];
  const isNew = !existing;
  if (existing) {
    state.members[user.id] = {
      ...existing,
      email: email || existing.email,
      name: user.name ?? existing.name,
      image: user.image ?? existing.image,
      cargo: normalizeCargo(existing.cargo),
      updatedAt: now,
    };
  } else {
    state.members[user.id] = {
      id: user.id,
      email,
      name: user.name ?? null,
      image: user.image ?? null,
      cargo: bootstrapCargoFromEnv(email),
      updatedAt: now,
    };
  }
  await writeMembrosState(state);
  if (isNew) {
    const nome =
      user.name?.trim() ||
      (email ? email.split("@")[0] : null) ||
      "Novo usuário";
    await appendActivity({
      action: "cadastro",
      userId: user.id,
      userName: nome,
      userEmail: email,
      cargo: bootstrapCargoFromEnv(email),
      ip: null,
      userAgent: null,
      detail: JSON.stringify({ origem: "oauth_primeiro_acesso" }),
      skipThrottle: true,
    }).catch(() => {});
  }
}

export function countAdministradores(state: MembrosState): number {
  return Object.values(state.members).filter(
    (m) => normalizeCargo(m.cargo) === "administrador"
  ).length;
}

export async function setMemberCargo(params: {
  targetUserId: string;
  newCargo: Cargo;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const { targetUserId, newCargo } = params;
  const state = await readMembrosState();
  const member = state.members[targetUserId];
  if (!member) {
    return { ok: false, error: "Membro não encontrado." };
  }
  const current = normalizeCargo(member.cargo);
  if (current === "administrador" && newCargo !== "administrador") {
    if (countAdministradores(state) <= 1) {
      return {
        ok: false,
        error:
          "Não é possível rebaixar o único administrador. Promova outro membro antes.",
      };
    }
  }
  state.members[targetUserId] = {
    ...member,
    cargo: newCargo,
    updatedAt: new Date().toISOString(),
  };
  await writeMembrosState(state);
  return { ok: true };
}

export function listMembersSorted(state: MembrosState): MembroPersistido[] {
  return Object.values(state.members)
    .map((m) => ({
      ...m,
      cargo: normalizeCargo(m.cargo),
    }))
    .sort((a, b) =>
      (a.name || a.email).localeCompare(b.name || b.email, "pt-BR", {
        sensitivity: "base",
      })
    );
}
