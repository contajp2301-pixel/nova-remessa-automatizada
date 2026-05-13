import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import type { Cargo } from "@/lib/types";
import { normalizeCargo } from "@/lib/cargo-utils";

/** Segredo usado para JWT/cookies (obrigatório em produção). */
const authSecret =
  process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "";

/**
 * Configuração compatível com Edge (middleware).
 * Não importar módulos Node-only (fs, @netlify/blobs via membros-store, etc.).
 */
export const authConfig = {
  ...(authSecret ? { secret: authSecret } : {}),
  providers: [Google],
  pages: {
    signIn: "/login",
  },
  trustHost: true,
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        if (token.sub) {
          session.user.id = token.sub;
        }
        const raw = token.cargo as string | undefined;
        session.user.cargo = normalizeCargo(raw) as Cargo;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
