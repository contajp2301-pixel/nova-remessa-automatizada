import type { DefaultSession } from "next-auth";
import type { Cargo } from "@/lib/types";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      cargo: Cargo;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    cargo?: Cargo;
  }
}
