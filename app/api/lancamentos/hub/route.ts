import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { appendActivity } from "@/lib/activity-log-store";
import {
  appendHistoricoHub,
  appendNotificacaoHub,
  marcarNotificacaoLidaHub,
  marcarTodasNotificacoesLidasHub,
  mergeStatusHub,
  mergeUserDadosHub,
  readLancamentosHub,
} from "@/lib/lancamentos-hub-store";
import { readMembrosState } from "@/lib/membros-store";
import { normalizeCargo } from "@/lib/cargo-utils";
import {
  CARGOS_ORDEM,
  type Cargo,
  type DadosUsuario,
  type HistoricoOperacao,
  type Notificacao,
  type StatusOperacao,
} from "@/lib/types";

export const runtime = "nodejs";

const CARGO_SET = new Set<string>(CARGOS_ORDEM);

function isCargoField(v: unknown): v is Cargo {
  return typeof v === "string" && CARGO_SET.has(v);
}

function isNotificacao(n: unknown): n is Notificacao {
  if (!n || typeof n !== "object") return false;
  const o = n as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    (o.tipo === "inicio_operacoes" || o.tipo === "fim_operacoes") &&
    typeof o.usuarioId === "string" &&
    typeof o.usuarioNome === "string" &&
    isCargoField(o.cargo) &&
    typeof o.timestamp === "string" &&
    typeof o.data === "string" &&
    typeof o.lida === "boolean"
  );
}

function isDadosUsuario(d: unknown): d is DadosUsuario {
  if (!d || typeof d !== "object") return false;
  const o = d as Record<string, unknown>;
  return (
    Array.isArray(o.vendas) &&
    Array.isArray(o.reinvestimentos) &&
    typeof o.creditosBase === "number"
  );
}

function isHistorico(h: unknown): h is HistoricoOperacao {
  if (!h || typeof h !== "object") return false;
  const o = h as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.usuarioId === "string" &&
    typeof o.usuarioNome === "string" &&
    typeof o.data === "string" &&
    typeof o.inicioTimestamp === "string" &&
    typeof o.fimTimestamp === "string" &&
    Array.isArray(o.vendas) &&
    Array.isArray(o.reinvestimentos) &&
    typeof o.totalVendas === "number" &&
    typeof o.quantidadeVendas === "number" &&
    typeof o.totalReinvestido === "number" &&
    typeof o.quantidadeReinvestimentos === "number" &&
    typeof o.lucroFinal === "number"
  );
}

/** GET: snapshot completo — apenas administrador. */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  if (session.user.cargo !== "administrador") {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }
  const hub = await readLancamentosHub();
  return NextResponse.json(hub);
}

interface PostBody {
  action?: string;
  dadosUsuario?: DadosUsuario;
  notificacao?: Notificacao;
  statusOperacoes?: Record<string, StatusOperacao>;
  historico?: HistoricoOperacao;
  notificacaoId?: string;
}

/** POST: sincronização de lançamentos, status e notificações da equipe. */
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

  const action = body.action;
  const cargo = normalizeCargo(session.user.cargo as string | undefined);
  const isAdmin = cargo === "administrador";

  if (action === "mergeDados") {
    if (!isDadosUsuario(body.dadosUsuario)) {
      return NextResponse.json({ error: "dadosUsuario inválido." }, { status: 400 });
    }
    await mergeUserDadosHub(session.user.id, body.dadosUsuario!);
    return NextResponse.json({ ok: true });
  }

  if (action === "appendNotificacao") {
    if (!isNotificacao(body.notificacao)) {
      return NextResponse.json({ error: "notificacao inválida." }, { status: 400 });
    }
    const n = body.notificacao!;
    if (!isAdmin && n.usuarioId !== session.user.id) {
      return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
    }
    if (!isAdmin && cargo !== "funcionario") {
      return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
    }
    await appendNotificacaoHub(n);

    const membros = await readMembrosState();
    const m = membros.members[n.usuarioId];
    const email = m?.email ?? "";
    const nome = n.usuarioNome;
    const cargoAlvo = normalizeCargo(n.cargo as string | undefined) as Cargo;
    await appendActivity({
      action: "operacao_equipe",
      userId: n.usuarioId,
      userName: nome,
      userEmail: email,
      cargo: cargoAlvo,
      ip: null,
      userAgent: null,
      value: n.lucroFinal ?? null,
      detail: JSON.stringify({
        tipoEvento: n.tipo,
        data: n.data,
        horario: n.timestamp,
        operador: nome,
        resumo:
          n.tipo === "fim_operacoes"
            ? {
                quantidadeVendas: n.quantidadeVendas,
                quantidadeReinvestimentos: n.quantidadeReinvestimentos,
                lucroFinal: n.lucroFinal,
              }
            : undefined,
      }),
      skipThrottle: true,
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  }

  if (action === "mergeStatus") {
    const patch = body.statusOperacoes;
    if (!patch || typeof patch !== "object") {
      return NextResponse.json({ error: "statusOperacoes inválido." }, { status: 400 });
    }
    let toMerge: Record<string, StatusOperacao> = patch;
    if (!isAdmin) {
      const own = patch[session.user.id];
      if (!own || own.usuarioId !== session.user.id) {
        return NextResponse.json({ error: "Só é possível alterar o próprio status." }, { status: 403 });
      }
      toMerge = { [session.user.id]: own };
    }
    await mergeStatusHub(toMerge);
    return NextResponse.json({ ok: true });
  }

  if (action === "appendHistorico") {
    if (!isHistorico(body.historico)) {
      return NextResponse.json({ error: "historico inválido." }, { status: 400 });
    }
    const h = body.historico!;
    if (!isAdmin && h.usuarioId !== session.user.id) {
      return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
    }
    await appendHistoricoHub(h);
    return NextResponse.json({ ok: true });
  }

  if (action === "marcarNotificacaoLida") {
    if (!isAdmin) {
      return NextResponse.json({ error: "Apenas administrador." }, { status: 403 });
    }
    const id = body.notificacaoId;
    if (typeof id !== "string" || !id) {
      return NextResponse.json({ error: "notificacaoId obrigatório." }, { status: 400 });
    }
    await marcarNotificacaoLidaHub(id);
    return NextResponse.json({ ok: true });
  }

  if (action === "marcarTodasNotificacoesLidas") {
    if (!isAdmin) {
      return NextResponse.json({ error: "Apenas administrador." }, { status: 403 });
    }
    await marcarTodasNotificacoesLidasHub();
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
}
