"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Sparkles } from "lucide-react";

function LoginForm() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(callbackUrl.startsWith("/") ? callbackUrl : "/");
    }
  }, [status, router, callbackUrl]);

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Spinner className="mx-auto mb-4 h-10 w-10 text-primary" />
          <p className="text-sm text-muted-foreground">Carregando…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="pointer-events-none fixed inset-0 app-mesh opacity-90" aria-hidden />
      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-white/[0.08] bg-card/70 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-indigo-500 to-teal-500 shadow-lg shadow-primary/25 ring-1 ring-inset ring-white/20">
              <Sparkles className="h-10 w-10 text-white" aria-hidden />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Workspace
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Controle de Vendas
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Painel operacional da equipe
            </p>
          </div>

          <p className="mb-8 text-center text-sm leading-relaxed text-muted-foreground">
            Entre com sua conta Google para acessar vendas, reinvestimentos e
            operações.
          </p>

          <Button
            type="button"
            onClick={() =>
              signIn("google", {
                callbackUrl: callbackUrl.startsWith("/") ? callbackUrl : "/",
              })
            }
            className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white font-semibold text-zinc-900 shadow-lg transition-all duration-200 hover:bg-zinc-100 hover:shadow-xl active:scale-[0.99]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Entrar com Google
          </Button>

          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground/80">
            Ao continuar, você concorda com os termos de uso e a política de
            privacidade da organização.
          </p>
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground/60">
          Controle de Vendas — experiência segura e em tempo real
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Spinner className="h-10 w-10 text-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
