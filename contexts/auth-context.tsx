"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useSession, signOut } from "next-auth/react";
import type { Usuario, Cargo } from "@/lib/types";

interface AuthContextType {
  usuario: Usuario | null;
  /** Estado da sessão Auth.js (útil para loading no cliente) */
  sessionStatus: "loading" | "authenticated" | "unauthenticated";
  logout: () => void;
  isAdmin: boolean;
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
    return {
      id,
      nome,
      email,
      cargo: u.cargo ?? "funcionario",
      avatar: initialsFromName(nome),
      imagemUrl: u.image,
    };
  }, [session, status]);

  const logout = () => {
    signOut({ callbackUrl: "/login" });
  };

  const isAdmin = usuario?.cargo === "administrador";
  const isModerador = usuario?.cargo === "moderador" || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        usuario,
        sessionStatus: status,
        logout,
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

export function getCargoLabel(cargo: Cargo): string {
  const labels: Record<Cargo, string> = {
    administrador: "Administrador",
    moderador: "Moderador",
    funcionario: "Funcionário",
  };
  return labels[cargo];
}

export function getCargoColor(cargo: Cargo): string {
  const colors: Record<Cargo, string> = {
    administrador: "bg-red-500",
    moderador: "bg-amber-500",
    funcionario: "bg-blue-500",
  };
  return colors[cargo];
}
