"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Users, Loader2, AlertCircle } from "lucide-react";
import type { MembroPersistido } from "@/lib/membros-store";
import type { Cargo } from "@/lib/types";
import {
  cargoLabel,
  cargoBadgeClass,
  cargosAtribuiveisPorAtor,
  normalizeCargo,
} from "@/lib/cargo-utils";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";

export function GerenciarEquipePanel() {
  const { data: session, update } = useSession();
  const { usuario, permissoes } = useAuth();
  const [members, setMembers] = useState<MembroPersistido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  /** Rascunho do cargo selecionado por membro (só envia ao clicar Salvar). */
  const [draftCargos, setDraftCargos] = useState<Partial<Record<string, Cargo>>>(
    {}
  );

  const actorCargo = usuario?.cargo ?? "visualizador";
  const opçõesAtribuição = useMemo(
    () => cargosAtribuiveisPorAtor(actorCargo),
    [actorCargo]
  );
  const podeAlterar = permissoes?.canViewEquipeTab ?? false;

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/membros");
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Falha ao carregar a equipe.");
      }
      const data = await res.json();
      setMembers(data.members ?? []);
      setDraftCargos({});
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const salvarCargo = async (userId: string) => {
    const m = members.find((x) => x.id === userId);
    if (!m) return;
    const escolhido = draftCargos[userId] ?? m.cargo;
    if (escolhido === m.cargo) return;

    setSavingId(userId);
    setError(null);
    try {
      const res = await fetch("/api/membros", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, cargo: escolhido }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível atualizar o cargo.");
      }
      setMembers(data.members ?? []);
      setDraftCargos((prev) => {
        const n = { ...prev };
        delete n[userId];
        return n;
      });
      if (session?.user?.id === userId) {
        await update();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao salvar.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Card className="overflow-hidden border-white/[0.08] bg-card/60 shadow-2xl shadow-black/40 backdrop-blur-sm">
      <CardHeader className="space-y-1 border-b border-border pb-4">
        <CardTitle className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Users className="h-5 w-5 text-primary" />
          Equipe
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Hierarquia: Administrador &gt; Gerente &gt; Funcionário &gt; Visualizador.
          Administrador pode atribuir qualquer cargo; gerente só Gerente, Funcionário
          ou Visualizador e não altera administradores. O último administrador não pode
          ser rebaixado.
        </p>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
            Carregando equipe…
          </div>
        ) : members.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nenhum usuário cadastrado ainda. Os perfis aparecem após o primeiro login.
          </p>
        ) : (
          <ul className="space-y-4">
            {members.map((m) => {
              const cargoAtual = normalizeCargo(m.cargo);
              const bloqueadoGerenteEmAdmin =
                actorCargo === "gerente" && cargoAtual === "administrador";
              const valorSelect = draftCargos[m.id] ?? cargoAtual;
              const mudou = valorSelect !== cargoAtual;

              return (
                <li
                  key={m.id}
                  className="rounded-xl border border-border bg-background/60 p-4 shadow-inner"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      {m.image ? (
                        <img
                          src={m.image}
                          alt=""
                          width={48}
                          height={48}
                          className="h-12 w-12 shrink-0 rounded-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div
                          className={cn(
                            "flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white",
                            cargoBadgeClass(cargoAtual)
                          )}
                        >
                          {(m.name || m.email || "?")
                            .split(/\s+/)
                            .filter(Boolean)
                            .map((p) => p[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-foreground">
                          {m.name || "Sem nome"}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {m.email || "—"}
                        </p>
                        <div className="mt-2 lg:hidden">
                          <Badge variant="outline" className="text-xs">
                            Cargo atual: {cargoLabel(cargoAtual)}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
                      <div className="hidden shrink-0 lg:block">
                        <Badge variant="outline">{cargoLabel(cargoAtual)}</Badge>
                      </div>

                      {podeAlterar && !bloqueadoGerenteEmAdmin && (
                        <>
                          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:min-w-[220px] sm:max-w-xs">
                            <span className="text-xs font-medium text-muted-foreground">
                              Alterar cargo
                            </span>
                            <Select
                              value={valorSelect}
                              disabled={savingId === m.id}
                              onValueChange={(v) =>
                                setDraftCargos((prev) => ({
                                  ...prev,
                                  [m.id]: v as Cargo,
                                }))
                              }
                            >
                              <SelectTrigger className="h-11 w-full border-border bg-background">
                                <SelectValue placeholder="Cargo" />
                              </SelectTrigger>
                              <SelectContent>
                                {opçõesAtribuição.map((c) => (
                                  <SelectItem key={c} value={c}>
                                    {cargoLabel(c)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <Button
                            type="button"
                            className="h-11 shrink-0 sm:w-auto"
                            disabled={!mudou || savingId === m.id}
                            onClick={() => void salvarCargo(m.id)}
                          >
                            {savingId === m.id ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Salvando…
                              </>
                            ) : (
                              "Salvar"
                            )}
                          </Button>
                        </>
                      )}

                      {bloqueadoGerenteEmAdmin && (
                        <p className="text-xs text-amber-200/90">
                          Somente um administrador pode alterar este perfil.
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {!loading && members.length > 0 && (
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full sm:w-auto"
            onClick={() => void load()}
          >
            Atualizar lista
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
