import type { Cargo } from "@/lib/types";
import { CARGOS_ORDEM } from "@/lib/types";

/** Migra cargos legados persistidos ou em JWT antigo. */
export function normalizeCargo(raw: string | undefined | null): Cargo {
  if (raw === "moderador") return "gerente";
  if (
    raw === "administrador" ||
    raw === "gerente" ||
    raw === "funcionario" ||
    raw === "visualizador"
  ) {
    return raw;
  }
  return "funcionario";
}

export function cargoLabel(cargo: Cargo): string {
  const labels: Record<Cargo, string> = {
    administrador: "Administrador",
    gerente: "Gerente",
    funcionario: "Funcionário",
    visualizador: "Visualizador",
  };
  return labels[cargo];
}

export function cargoBadgeClass(cargo: Cargo): string {
  const map: Record<Cargo, string> = {
    administrador: "bg-rose-500/90",
    gerente: "bg-amber-500/90",
    funcionario: "bg-sky-500/90",
    visualizador: "bg-slate-500/90",
  };
  return map[cargo];
}

export function isCargo(value: unknown): value is Cargo {
  return (
    value === "administrador" ||
    value === "gerente" ||
    value === "funcionario" ||
    value === "visualizador"
  );
}

/**
 * Cargos que o ator pode atribuir na aba Equipe.
 * Administrador: todos. Gerente: Gerente, Funcionário, Visualizador (nunca Administrador).
 */
export function cargosAtribuiveisPorAtor(actor: Cargo): Cargo[] {
  if (actor === "administrador") return [...CARGOS_ORDEM];
  if (actor === "gerente") return ["gerente", "funcionario", "visualizador"];
  return [];
}
