import { handlers } from "@/auth";

/** Netlify: evita edge em rotas que dependem de crypto/segredo de forma inconsistente. */
export const runtime = "nodejs";

export const { GET, POST } = handlers;
