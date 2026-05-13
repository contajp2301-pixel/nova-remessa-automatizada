import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import type { Cargo } from "@/lib/types";
import {
  getEffectiveCargo,
  upsertMemberOnSignIn,
} from "@/lib/membros-store";
import { normalizeCargo } from "@/lib/cargo-utils";

/** Segredo usado para JWT/cookies (obrigatório em produção). */
const authSecret =
  process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...(authSecret ? { secret: authSecret } : {}),
  providers: [
    Google,
  ],
  pages: {
    signIn: "/login",
  },
  events: {
    async signIn({ user }) {
      if (user?.id) {
        await upsertMemberOnSignIn({
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        });
      }
    },
  },
  callbacks: {
    async jwt({ token, trigger }) {
      const email = token.email as string | undefined;
      const sub = token.sub;
      if (sub) {
        const cargo = await getEffectiveCargo(sub, email);
        token.cargo = cargo;
      }
      if (trigger === "update" && sub) {
        token.cargo = await getEffectiveCargo(sub, email);
      }
      return token;
    },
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
  trustHost: true,
});
