import type { Cargo } from "@/lib/types";
import { normalizeCargo } from "@/lib/cargo-utils";
import {
  type ActivityAction,
  type ActivityLogEntry,
  ACTIVITY_ACTIONS_ACTIVE_TODAY,
  ACTIVITY_ACTION_LABELS,
} from "@/lib/activity-log-types";

const BLOB_STORE_NAME = "controle-vendas-activity";
const BLOB_KEY = "activity-log-v1";
const MAX_ENTRIES = 5000;

export interface ActivityLogState {
  entries: ActivityLogEntry[];
}

function emptyState(): ActivityLogState {
  return { entries: [] };
}

function migrateState(raw: unknown): ActivityLogState {
  if (!raw || typeof raw !== "object" || !("entries" in raw)) {
    return emptyState();
  }
  const entries = (raw as ActivityLogState).entries;
  if (!Array.isArray(entries)) return emptyState();
  const out: ActivityLogEntry[] = [];
  for (const row of entries) {
    if (!row || typeof row !== "object") continue;
    const e = row as Partial<ActivityLogEntry>;
    if (
      typeof e.id !== "string" ||
      typeof e.timestamp !== "string" ||
      typeof e.action !== "string" ||
      typeof e.userId !== "string"
    ) {
      continue;
    }
    out.push({
      id: e.id,
      timestamp: e.timestamp,
      action: e.action as ActivityAction,
      userId: e.userId,
      userName: typeof e.userName === "string" ? e.userName : "",
      userEmail: typeof e.userEmail === "string" ? e.userEmail : "",
      cargo: normalizeCargo(e.cargo as string | undefined),
      ip: typeof e.ip === "string" ? e.ip : null,
      userAgent: typeof e.userAgent === "string" ? e.userAgent : null,
      value: typeof e.value === "number" ? e.value : null,
      detail: typeof e.detail === "string" ? e.detail : null,
      actorUserId: typeof e.actorUserId === "string" ? e.actorUserId : null,
      actorName: typeof e.actorName === "string" ? e.actorName : null,
    });
  }
  return { entries: out };
}

async function readFromBlobIfAvailable(): Promise<ActivityLogState | undefined> {
  try {
    const { getDeployStore } = await import("@netlify/blobs");
    const store = getDeployStore({ name: BLOB_STORE_NAME });
    const json = await store.get(BLOB_KEY, { type: "json" });
    return migrateState(json ?? {});
  } catch {
    return undefined;
  }
}

async function readFromFile(): Promise<ActivityLogState | null> {
  try {
    const fs = await import("fs/promises");
    const path = await import("path");
    const file = path.join(process.cwd(), "data", "activity-log.json");
    const raw = await fs.readFile(file, "utf-8");
    return migrateState(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeToFile(state: ActivityLogState): Promise<void> {
  const fs = await import("fs/promises");
  const path = await import("path");
  const dir = path.join(process.cwd(), "data");
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "activity-log.json");
  await fs.writeFile(file, JSON.stringify(state, null, 2), "utf-8");
}

async function writeToBlob(state: ActivityLogState): Promise<boolean> {
  try {
    const { getDeployStore } = await import("@netlify/blobs");
    const store = getDeployStore({ name: BLOB_STORE_NAME });
    await store.setJSON(BLOB_KEY, state);
    return true;
  } catch {
    return false;
  }
}

export async function readActivityLogState(): Promise<ActivityLogState> {
  const fromBlob = await readFromBlobIfAvailable();
  if (fromBlob !== undefined) return fromBlob;
  const file = await readFromFile();
  if (file) return file;
  return emptyState();
}

export async function writeActivityLogState(state: ActivityLogState): Promise<void> {
  const ok = await writeToBlob(state);
  if (ok) return;
  await writeToFile(state);
}

/** Data yyyy-MM-dd no fuso de São Paulo. */
export function dateYmdInBrazil(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function todayYmdBrazil(): string {
  return dateYmdInBrazil(new Date());
}

const THROTTLE_MINUTES: Partial<Record<ActivityAction, number>> = {
  acesso_dashboard: 12,
  login: 5,
};

function withinThrottle(
  state: ActivityLogState,
  userId: string,
  action: ActivityAction,
  minutes: number
): boolean {
  const cutoff = Date.now() - minutes * 60 * 1000;
  for (let i = state.entries.length - 1; i >= 0; i--) {
    const e = state.entries[i]!;
    if (e.userId !== userId || e.action !== action) continue;
    const t = new Date(e.timestamp).getTime();
    if (t >= cutoff) return true;
    break;
  }
  return false;
}

export interface AppendActivityInput {
  action: ActivityAction;
  userId: string;
  userName: string;
  userEmail: string;
  cargo: Cargo;
  ip?: string | null;
  userAgent?: string | null;
  value?: number | null;
  detail?: string | null;
  actorUserId?: string | null;
  actorName?: string | null;
  skipThrottle?: boolean;
}

export async function appendActivity(input: AppendActivityInput): Promise<ActivityLogEntry> {
  const state = await readActivityLogState();
  const throttleM = THROTTLE_MINUTES[input.action];
  if (
    !input.skipThrottle &&
    throttleM != null &&
    withinThrottle(state, input.userId, input.action, throttleM)
  ) {
    const last = [...state.entries].reverse().find(
      (e) => e.userId === input.userId && e.action === input.action
    );
    if (last) return last;
  }

  const entry: ActivityLogEntry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    action: input.action,
    userId: input.userId,
    userName: input.userName,
    userEmail: input.userEmail,
    cargo: normalizeCargo(input.cargo),
    ip: input.ip ?? null,
    userAgent: input.userAgent ?? null,
    value: input.value ?? null,
    detail: input.detail ?? null,
    actorUserId: input.actorUserId ?? null,
    actorName: input.actorName ?? null,
  };

  state.entries.push(entry);
  if (state.entries.length > MAX_ENTRIES) {
    state.entries = state.entries.slice(-MAX_ENTRIES);
  }
  await writeActivityLogState(state);
  return entry;
}

export function countActiveUsersTodayBrazil(
  state: ActivityLogState,
  todayYmd: string = todayYmdBrazil()
): { count: number; userIds: string[] } {
  const set = new Set<string>();
  for (const e of state.entries) {
    if (!ACTIVITY_ACTIONS_ACTIVE_TODAY.has(e.action)) continue;
    if (dateYmdInBrazil(e.timestamp) !== todayYmd) continue;
    set.add(e.userId);
  }
  return { count: set.size, userIds: [...set] };
}

export interface ActivityQueryFilters {
  userId?: string;
  action?: ActivityAction;
  /** Se definido, só entradas cuja ação está na lista. */
  actionsIn?: ActivityAction[];
  fromYmd?: string;
  toYmd?: string;
  q?: string;
  limit?: number;
}

export function queryActivityEntries(
  state: ActivityLogState,
  filters: ActivityQueryFilters
): ActivityLogEntry[] {
  const limit = Math.min(filters.limit ?? 500, 2000);
  const q = filters.q?.trim().toLowerCase();
  const fromY = filters.fromYmd;
  const toY = filters.toYmd;

  let list = [...state.entries].reverse();

  if (filters.userId) {
    list = list.filter((e) => e.userId === filters.userId);
  }
  if (filters.action) {
    list = list.filter((e) => e.action === filters.action);
  }
  if (filters.actionsIn && filters.actionsIn.length > 0 && !filters.action) {
    const allow = new Set(filters.actionsIn);
    list = list.filter((e) => allow.has(e.action));
  }
  if (fromY) {
    list = list.filter((e) => dateYmdInBrazil(e.timestamp) >= fromY);
  }
  if (toY) {
    list = list.filter((e) => dateYmdInBrazil(e.timestamp) <= toY);
  }
  if (q) {
    list = list.filter(
      (e) =>
        e.userName.toLowerCase().includes(q) ||
        e.userEmail.toLowerCase().includes(q) ||
        (e.detail && e.detail.toLowerCase().includes(q)) ||
        ACTIVITY_ACTION_LABELS[e.action].toLowerCase().includes(q)
    );
  }

  return list.slice(0, limit);
}
