"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Search, RefreshCw, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { cargoBadgeClass, cargoLabel } from "@/lib/cargo-utils";
import {
  ACTIVITY_ACTION_LABELS,
  type ActivityAction,
  type ActivityLogEntry,
} from "@/lib/activity-log-types";
import { useAuth } from "@/contexts/auth-context";

function formatCurrency(value: number | null): string {
  if (value == null || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatWhen(iso: string): string {
  try {
    return format(parseISO(iso), "dd/MM/yyyy HH:mm:ss", { locale: ptBR });
  } catch {
    return iso;
  }
}

const ALL_ACTIONS = Object.keys(ACTIVITY_ACTION_LABELS) as ActivityAction[];

export function AdminLogsPanel() {
  const { isAdmin } = useAuth();
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [users, setUsers] = useState<{ id: string; name: string; email: string }[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string>("");
  const [action, setAction] = useState<string>("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [qDebounced, setQDebounced] = useState("");
  /** Foco nos eventos operacionais (cadastro, login, ops, vendas, reinvestimentos, cargos). */
  const [apenasOperacional, setApenasOperacional] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setQDebounced(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const buildQuery = useCallback(() => {
    const p = new URLSearchParams();
    p.set("limit", "400");
    if (userId) p.set("userId", userId);
    if (action) p.set("action", action);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (qDebounced) p.set("q", qDebounced);
    if (apenasOperacional && !action) p.set("preset", "principal");
    return p.toString();
  }, [userId, action, from, to, qDebounced, apenasOperacional]);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/activity?${buildQuery()}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        entries: ActivityLogEntry[];
        users?: { id: string; name: string; email: string }[];
      };
      setEntries(data.entries ?? []);
      setUsers(data.users ?? []);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, buildQuery]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!isAdmin) return;
    const tick = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      void load();
    };
    const id = setInterval(tick, 4000);
    const onVis = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [isAdmin, load]);

  const actionOptions = useMemo(
    () =>
      ALL_ACTIONS.slice().sort((a, b) =>
        ACTIVITY_ACTION_LABELS[a].localeCompare(
          ACTIVITY_ACTION_LABELS[b],
          "pt-BR"
        )
      ),
    []
  );

  if (!isAdmin) return null;

  return (
    <div className="space-y-6 pb-28 md:pb-10">
      <div className="flex flex-col gap-3 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-transparent to-transparent p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 ring-1 ring-inset ring-violet-400/25">
            <Filter className="h-5 w-5 text-violet-300" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              Logs de atividade
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Histórico completo — atualiza automaticamente a cada poucos
              segundos.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 border-white/15 bg-black/30"
          onClick={() => void load()}
          disabled={loading}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Atualizar
        </Button>
      </div>

      <Card className="border-white/[0.08] bg-card/60 shadow-xl">
        <CardHeader className="space-y-4 border-b border-white/10 pb-4">
          <CardTitle className="text-base font-semibold text-foreground">
            Filtros
          </CardTitle>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-black/20 p-3 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <Label
                  htmlFor="logs-apenas-op"
                  className="text-sm font-medium text-foreground"
                >
                  Apenas atividade operacional
                </Label>
                <p className="text-xs text-muted-foreground">
                  Cadastros, logins, operações, vendas, reinvestimentos e mudanças
                  de cargo (oculta dashboard, logout, créditos etc.).
                </p>
              </div>
              <Switch
                id="logs-apenas-op"
                checked={apenasOperacional}
                onCheckedChange={setApenasOperacional}
              />
            </div>
            <div className="space-y-2 xl:col-span-2">
              <Label className="text-xs text-muted-foreground">Busca</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Nome, e-mail, detalhe…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="border-white/10 bg-black/25 pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Usuário</Label>
              <Select
                value={userId || "__all__"}
                onValueChange={(v) => setUserId(v === "__all__" ? "" : v)}
              >
                <SelectTrigger className="border-white/10 bg-black/25">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Todos os usuários</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name || u.email || u.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Tipo</Label>
              <Select
                value={action || "__all__"}
                onValueChange={(v) => setAction(v === "__all__" ? "" : v)}
              >
                <SelectTrigger className="border-white/10 bg-black/25">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  <SelectItem value="__all__">Todos os tipos</SelectItem>
                  {actionOptions.map((a) => (
                    <SelectItem key={a} value={a}>
                      {ACTIVITY_ACTION_LABELS[a]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">De (data)</Label>
              <Input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="border-white/10 bg-black/25"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Até (data)</Label>
              <Input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="border-white/10 bg-black/25"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="hidden md:block">
            <ScrollArea className="h-[min(70vh,560px)]">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="w-[160px] text-muted-foreground">
                      Quando
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Usuário
                    </TableHead>
                    <TableHead className="text-muted-foreground">Ação</TableHead>
                    <TableHead className="text-muted-foreground">Cargo</TableHead>
                    <TableHead className="text-right text-muted-foreground">
                      Valor
                    </TableHead>
                    <TableHead className="text-muted-foreground">IP / UA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-12 text-center text-muted-foreground"
                      >
                        {loading ? "Carregando…" : "Nenhum registro encontrado."}
                      </TableCell>
                    </TableRow>
                  ) : (
                    entries.map((e) => (
                      <TableRow
                        key={e.id}
                        className="border-white/10 hover:bg-white/[0.03]"
                      >
                        <TableCell className="align-top text-xs tabular-nums text-muted-foreground">
                          {formatWhen(e.timestamp)}
                        </TableCell>
                        <TableCell className="align-top">
                          <div className="font-medium text-foreground">
                            {e.userName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {e.userEmail}
                          </div>
                          {e.actorName && (
                            <div className="mt-1 text-[11px] text-violet-300/90">
                              Por: {e.actorName}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="align-top text-sm">
                          {ACTIVITY_ACTION_LABELS[e.action]}
                        </TableCell>
                        <TableCell className="align-top">
                          <Badge
                            variant="outline"
                            className={`border-white/10 text-xs ${cargoBadgeClass(e.cargo)}`}
                          >
                            {cargoLabel(e.cargo)}
                          </Badge>
                        </TableCell>
                        <TableCell className="align-top text-right text-sm tabular-nums text-emerald-300/90">
                          {formatCurrency(e.value)}
                        </TableCell>
                        <TableCell className="max-w-[220px] align-top text-xs text-muted-foreground">
                          <div className="truncate" title={e.ip ?? ""}>
                            {e.ip ?? "—"}
                          </div>
                          <div className="mt-1 line-clamp-2 break-all opacity-80">
                            {e.userAgent ?? "—"}
                          </div>
                          {e.detail && (
                            <pre className="mt-1 max-h-20 overflow-auto whitespace-pre-wrap break-words rounded border border-white/5 bg-black/30 p-1.5 text-[10px] leading-snug">
                              {e.detail}
                            </pre>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>

          <div className="space-y-3 p-4 md:hidden">
            {entries.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {loading ? "Carregando…" : "Nenhum registro encontrado."}
              </p>
            ) : (
              entries.map((e) => (
                <div
                  key={e.id}
                  className="rounded-2xl border border-white/10 bg-black/25 p-4 shadow-inner"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {formatWhen(e.timestamp)}
                    </span>
                    <Badge
                      variant="outline"
                      className={`border-white/10 text-[10px] ${cargoBadgeClass(e.cargo)}`}
                    >
                      {cargoLabel(e.cargo)}
                    </Badge>
                  </div>
                  <p className="mt-2 font-medium text-foreground">{e.userName}</p>
                  <p className="text-xs text-muted-foreground">{e.userEmail}</p>
                  {e.actorName && (
                    <p className="mt-1 text-[11px] text-violet-300/90">
                      Por: {e.actorName}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-foreground/90">
                    {ACTIVITY_ACTION_LABELS[e.action]}
                  </p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-emerald-300/90">
                    {formatCurrency(e.value)}
                  </p>
                  <div className="mt-2 space-y-1 border-t border-white/10 pt-2 text-[11px] text-muted-foreground">
                    <p>
                      <span className="font-medium text-foreground/70">IP:</span>{" "}
                      {e.ip ?? "—"}
                    </p>
                    <p className="line-clamp-3 break-all">
                      <span className="font-medium text-foreground/70">
                        Dispositivo:
                      </span>{" "}
                      {e.userAgent ?? "—"}
                    </p>
                    {e.detail && (
                      <pre className="mt-1 max-h-24 overflow-auto whitespace-pre-wrap rounded border border-white/5 bg-black/40 p-2 text-[10px]">
                        {e.detail}
                      </pre>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
