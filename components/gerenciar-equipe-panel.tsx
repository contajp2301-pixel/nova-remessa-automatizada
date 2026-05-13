"use client";

import { useCallback, useEffect, useState } from "react";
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
import { Users, Shield, Loader2, AlertCircle } from "lucide-react";
import type { MembroPersistido } from "@/lib/membros-store";
import type { Cargo } from "@/lib/types";
import { CARGOS_ORDEM } from "@/lib/types";
import { cargoLabel, cargoBadgeClass } from "@/lib/cargo-utils";
import { cn } from "@/lib/utils";

export function GerenciarEquipePanel() {
  const { data: session, update } = useSession();
  const [members, setMembers] = useState<MembroPersistido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/membros");
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Falha ao carregar membros.");
      }
      const data = await res.json();
      setMembers(data.members ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const alterarCargo = async (userId: string, cargo: Cargo) => {
    setSavingId(userId);
    setError(null);
    try {
      const res = await fetch("/api/membros", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, cargo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível atualizar o cargo.");
      }
      setMembers(data.members ?? []);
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
    <Card className="border-border/80 bg-card/80 shadow-lg backdrop-blur-sm">
      <CardHeader className="space-y-1 border-b border-border pb-4">
        <CardTitle className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Users className="h-5 w-5 text-primary" />
          Gerenciar equipe
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Membros aparecem após o primeiro login. Apenas administradores alteram
          cargos. O último administrador não pode ser rebaixado.
        </p>
      </CardHeader>
      <CardContent className="pt-6 space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
            Carregando membros…
          </div>
        ) : members.length === 0 ? (
          <p className="text-center text-muted-foreground py-8 text-sm">
            Nenhum membro registrado ainda. Os usuários são adicionados no
            primeiro acesso.
          </p>
        ) : (
          <ul className="space-y-3">
            {members.map((m) => (
              <li
                key={m.id}
                className="rounded-xl border border-border bg-background/60 p-4 md:flex md:items-center md:justify-between md:gap-4"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {m.image ? (
                    <img
                      src={m.image}
                      alt=""
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-full object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white",
                        cargoBadgeClass(m.cargo)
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
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {m.name || "Sem nome"}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {m.email}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 md:hidden">
                      <Badge variant="outline" className="text-xs">
                        {cargoLabel(m.cargo)}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center md:mt-0 shrink-0">
                  <div className="hidden md:block">
                    <Badge variant="outline">{cargoLabel(m.cargo)}</Badge>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Select
                      value={m.cargo}
                      disabled={savingId === m.id}
                      onValueChange={(v) => void alterarCargo(m.id, v as Cargo)}
                    >
                      <SelectTrigger className="h-11 min-w-[200px] w-full sm:w-[220px] bg-background border-border">
                        <SelectValue placeholder="Cargo" />
                      </SelectTrigger>
                      <SelectContent>
                        {CARGOS_ORDEM.map((c) => (
                          <SelectItem key={c} value={c}>
                            {cargoLabel(c)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {savingId === m.id && (
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-muted-foreground">
          <Shield className="h-3.5 w-3.5" />
          <span>
            Em produção na Netlify, use{" "}
            <strong className="text-foreground">Netlify Blobs</strong> para
            persistir cargos entre deploys (pacote já incluído).
          </span>
        </div>

        {!loading && members.length > 0 && (
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto h-11"
            onClick={() => void load()}
          >
            Atualizar lista
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
