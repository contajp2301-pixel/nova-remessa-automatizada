"use client";

import { useAuth, getCargoLabel, getCargoColor } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User, ChevronDown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function UserHeader() {
  const { usuario, logout } = useAuth();

  if (!usuario) return null;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 items-start gap-4">
        <div
          className={cn(
            "relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
            "bg-gradient-to-br from-primary/25 via-primary/10 to-teal-500/10",
            "ring-1 ring-inset ring-white/10 shadow-lg shadow-primary/10"
          )}
        >
          <Sparkles className="h-6 w-6 text-primary" aria-hidden />
        </div>
        <div className="min-w-0 pt-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Workspace
          </p>
          <h1 className="mt-1 truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Controle de vendas
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Painel operacional — métricas, lançamentos e equipe.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                "h-12 gap-3 rounded-2xl border border-transparent px-2 pr-3 sm:px-3",
                "transition-all duration-200 hover:border-white/10 hover:bg-white/[0.04]"
              )}
            >
              <span
                className={cn(
                  "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl ring-2 ring-white/10"
                )}
              >
                {usuario.imagemUrl ? (
                  <img
                    src={usuario.imagemUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span
                    className={cn(
                      "flex h-full w-full items-center justify-center text-sm font-semibold text-white",
                      getCargoColor(usuario.cargo)
                    )}
                  >
                    {usuario.avatar}
                  </span>
                )}
              </span>
              <div className="hidden min-w-0 text-left md:block">
                <p className="truncate text-sm font-medium text-foreground">
                  {usuario.nome}
                </p>
                <p className="text-xs text-muted-foreground">
                  {getCargoLabel(usuario.cargo)}
                </p>
              </div>
              <ChevronDown className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-72 rounded-xl border border-white/10 bg-popover/95 p-1 shadow-2xl backdrop-blur-xl"
          >
            <DropdownMenuLabel className="px-3 py-2 text-xs font-normal text-muted-foreground">
              Conta
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem className="cursor-default gap-3 rounded-lg px-3 py-2.5 focus:bg-white/[0.06]">
              <User className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="truncate text-sm">{usuario.email}</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-default gap-3 rounded-lg px-3 py-2.5 focus:bg-white/[0.06]">
              <span
                className={cn(
                  "h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/20",
                  getCargoColor(usuario.cargo)
                )}
              />
              <span className="text-sm">{getCargoLabel(usuario.cargo)}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem
              className="cursor-pointer gap-3 rounded-lg px-3 py-2.5 text-destructive focus:bg-destructive/10 focus:text-destructive"
              onClick={() => logout()}
            >
              <LogOut className="h-4 w-4" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="hidden h-11 rounded-xl border-white/10 bg-white/[0.03] px-4 shadow-sm transition-all duration-200 hover:bg-white/[0.06] sm:inline-flex"
          onClick={() => logout()}
        >
          <LogOut className="h-4 w-4" />
          <span className="ml-2">Sair</span>
        </Button>
      </div>
    </div>
  );
}
