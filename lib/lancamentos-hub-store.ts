import type {
  DadosUsuario,
  HistoricoOperacao,
  Notificacao,
  StatusOperacao,
} from "@/lib/types";

const BLOB_STORE_NAME = "controle-vendas-hub";
const BLOB_KEY = "lancamentos-v1";
const MAX_NOTIFICACOES = 350;
const MAX_HISTORICO = 500;

export interface LancamentosHubState {
  dadosPorUsuario: Record<string, DadosUsuario>;
  notificacoes: Notificacao[];
  statusOperacoes: Record<string, StatusOperacao>;
  historicoOperacoes: HistoricoOperacao[];
}

function emptyHub(): LancamentosHubState {
  return {
    dadosPorUsuario: {},
    notificacoes: [],
    statusOperacoes: {},
    historicoOperacoes: [],
  };
}

function migrateHub(raw: unknown): LancamentosHubState {
  if (!raw || typeof raw !== "object") return emptyHub();
  const o = raw as Partial<LancamentosHubState>;
  return {
    dadosPorUsuario:
      o.dadosPorUsuario && typeof o.dadosPorUsuario === "object"
        ? (o.dadosPorUsuario as Record<string, DadosUsuario>)
        : {},
    notificacoes: Array.isArray(o.notificacoes)
      ? (o.notificacoes as Notificacao[])
      : [],
    statusOperacoes:
      o.statusOperacoes && typeof o.statusOperacoes === "object"
        ? (o.statusOperacoes as Record<string, StatusOperacao>)
        : {},
    historicoOperacoes: Array.isArray(o.historicoOperacoes)
      ? (o.historicoOperacoes as HistoricoOperacao[])
      : [],
  };
}

async function readFromBlob(): Promise<LancamentosHubState | undefined> {
  try {
    const { getDeployStore } = await import("@netlify/blobs");
    const store = getDeployStore({ name: BLOB_STORE_NAME });
    const json = await store.get(BLOB_KEY, { type: "json" });
    return migrateHub(json ?? {});
  } catch {
    return undefined;
  }
}

async function readFromFile(): Promise<LancamentosHubState | null> {
  try {
    const fs = await import("fs/promises");
    const path = await import("path");
    const file = path.join(process.cwd(), "data", "lancamentos-hub.json");
    const raw = await fs.readFile(file, "utf-8");
    return migrateHub(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeToFile(state: LancamentosHubState): Promise<void> {
  const fs = await import("fs/promises");
  const path = await import("path");
  const dir = path.join(process.cwd(), "data");
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "lancamentos-hub.json");
  await fs.writeFile(file, JSON.stringify(state, null, 2), "utf-8");
}

async function writeToBlob(state: LancamentosHubState): Promise<boolean> {
  try {
    const { getDeployStore } = await import("@netlify/blobs");
    const store = getDeployStore({ name: BLOB_STORE_NAME });
    await store.setJSON(BLOB_KEY, state);
    return true;
  } catch {
    return false;
  }
}

export async function readLancamentosHub(): Promise<LancamentosHubState> {
  const b = await readFromBlob();
  if (b !== undefined) return b;
  const f = await readFromFile();
  if (f) return f;
  return emptyHub();
}

export async function writeLancamentosHub(state: LancamentosHubState): Promise<void> {
  const ok = await writeToBlob(state);
  if (ok) return;
  await writeToFile(state);
}

export async function mergeUserDadosHub(
  userId: string,
  dados: DadosUsuario
): Promise<void> {
  const state = await readLancamentosHub();
  state.dadosPorUsuario[userId] = dados;
  await writeLancamentosHub(state);
}

export async function appendNotificacaoHub(n: Notificacao): Promise<void> {
  const state = await readLancamentosHub();
  state.notificacoes = [
    n,
    ...state.notificacoes.filter((x) => x.id !== n.id),
  ].slice(0, MAX_NOTIFICACOES);
  await writeLancamentosHub(state);
}

export async function mergeStatusHub(
  patch: Record<string, StatusOperacao>
): Promise<void> {
  const state = await readLancamentosHub();
  state.statusOperacoes = { ...state.statusOperacoes, ...patch };
  await writeLancamentosHub(state);
}

export async function appendHistoricoHub(h: HistoricoOperacao): Promise<void> {
  const state = await readLancamentosHub();
  state.historicoOperacoes = [h, ...state.historicoOperacoes.filter((x) => x.id !== h.id)].slice(
    0,
    MAX_HISTORICO
  );
  await writeLancamentosHub(state);
}

export async function marcarNotificacaoLidaHub(id: string): Promise<void> {
  const state = await readLancamentosHub();
  state.notificacoes = state.notificacoes.map((n) =>
    n.id === id ? { ...n, lida: true } : n
  );
  await writeLancamentosHub(state);
}

export async function marcarTodasNotificacoesLidasHub(): Promise<void> {
  const state = await readLancamentosHub();
  state.notificacoes = state.notificacoes.map((n) => ({ ...n, lida: true }));
  await writeLancamentosHub(state);
}
