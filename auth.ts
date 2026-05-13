import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import type { Cargo } from "@/lib/types";

/** Segredo usado para JWT/cookies (obrigatório em produção). */
const authSecret =
  process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "";

function resolveCargo(email: string | null | undefined): Cargo {
  if (!email) return "funcionario";
  const lower = email.toLowerCase();
  const admins = (process.env.AUTH_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (admins.includes(lower)) return "administrador";
  const mods = (process.env.AUTH_MODERATOR_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (mods.includes(lower)) return "moderador";
  return "funcionario";
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...(authSecret ? { secret: authSecret } : {}),
  providers: [
    // Usa AUTH_GOOGLE_ID e AUTH_GOOGLE_SECRET por inferência (mesmos nomes na Netlify).
    Google,
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token }) {
      if (token.email) {
        token.cargo = resolveCargo(token.email as string);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (token.sub) {
          session.user.id = token.sub;
        }
        session.user.cargo = resolveCargo(session.user.email);
      }
      return session;
    },
  },
  // Netlify não está na lista de hosts auto-confiáveis do Auth.js (só Vercel/CF Pages).
  // AUTH_TRUST_HOST=true no painel reforça o uso de X-Forwarded-* atrás do proxy.
  trustHost: true,
});
