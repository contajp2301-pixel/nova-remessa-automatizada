"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useSession, signOut } from "next-auth/react";
import type { Usuario, Cargo } from "@/lib/types";
import { permissoesPorCargo, type PermissoesUsuario } from "@/lib/permissions";
import { normalizeCargo } from "@/lib/cargo-utils";
import { cargoLabel, cargoBadgeClass } from "@/lib/cargo-utils";
import { postLogoutActivity } from "@/lib/client-activity";

interface AuthContextType {
  usuario: Usuario | null;
  sessionStatus: "loading" | "authenticated" | "unauthenticated";
  logout: () => void;
  cargo: Cargo | null;
  permissoes: PermissoesUsuario | null;
  /** @deprecated use permissoes.isAdministrador */
  isAdmin: boolean;
  /** @deprecated use permissoes.canViewNotificacoesEquipe */
  isModerador: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function initialsFromName(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  const usuario: Usuario | null = useMemo(() => {
    if (status !== "authenticated" || !session?.user) return null;
    const u = session.user;
    const id = u.id;
    if (!id) return null;
    const nome = u.name?.trim() || u.email?.split("@")[0] || "Usuário";
    const email = u.email ?? "";
    const cargo = normalizeCargo(u.cargo as string | undefined);
    return {
      id,
      nome,
      email,
      cargo,
      avatar: initialsFromName(nome),
      imagemUrl: u.image,
    };
  }, [session, status]);

  const cargo = usuario?.cargo ?? null;
  const permissoes = cargo ? permissoesPorCargo(cargo) : null;

  const logout = () => {
    postLogoutActivity();
    void signOut({ callbackUrl: "/login" });
  };

  const isAdmin = permissoes?.isAdministrador ?? false;
  const isModerador = permissoes?.canViewNotificacoesEquipe ?? false;

  return (
    <AuthContext.Provider
      value={{
        usuario,
        sessionStatus: status,
        logout,
        cargo,
        permissoes,
        isAdmin,
        isModerador,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}

/** @deprecated use cargoLabel from @/lib/cargo-utils */
export function getCargoLabel(cargo: Cargo): string {
  return cargoLabel(cargo);
}

/** @deprecated use cargoBadgeClass from @/lib/cargo-utils */
export function getCargoColor(cargo: Cargo): string {
  return cargoBadgeClass(cargo);
}
