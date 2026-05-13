import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import {
  getEffectiveCargo,
  upsertMemberOnSignIn,
} from "@/lib/membros-store";
import { appendActivity } from "@/lib/activity-log-store";

/**
 * Instância completa (Node): persistência de membros/cargos em Blobs/fs.
 * O middleware usa apenas `auth.config.ts` para não puxar código Node para o Edge.
 */
export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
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
        const cargo = await getEffectiveCargo(user.id, user.email ?? null);
        const nome =
          user.name?.trim() ||
          (user.email ? user.email.split("@")[0] : null) ||
          "Usuário";
        await appendActivity({
          action: "login",
          userId: user.id,
          userName: nome,
          userEmail: user.email ?? "",
          cargo,
          ip: null,
          userAgent: null,
          skipThrottle: true,
        }).catch(() => {});
      }
    },
  },
});
