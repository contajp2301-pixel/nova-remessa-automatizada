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
import { LogOut, User, ChevronDown, BarChart3 } from "lucide-react";

export function UserHeader() {
  const { usuario, logout } = useAuth();

  if (!usuario) return null;

  return (
    <div className="flex flex-col gap-4 border-b border-border/80 pb-4 md:flex-row md:items-center md:justify-between md:gap-6 md:border-0 md:pb-0">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <BarChart3 className="h-6 w-6" aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Controle de vendas
          </p>
          <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Painel operacional
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Resumo, operações e equipe em um só lugar.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-12 min-h-[48px] gap-2 rounded-xl px-3 hover:bg-muted/60"
            >
              {usuario.imagemUrl ? (
                <img
                  src={usuario.imagemUrl}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${getCargoColor(usuario.cargo)}`}
                >
                  {usuario.avatar}
                </div>
              )}
              <div className="hidden text-left sm:block">
                <p className="max-w-[160px] truncate text-sm font-medium text-foreground">
                  {usuario.nome}
                </p>
                <p className="text-xs text-muted-foreground">
                  {getCargoLabel(usuario.cargo)}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-64 border-border bg-popover text-popover-foreground"
          >
            <DropdownMenuLabel className="text-muted-foreground">
              Minha conta
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-default gap-2 focus:bg-muted">
              <User className="h-4 w-4 shrink-0" />
              <span className="truncate">{usuario.email}</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-default gap-2 focus:bg-muted">
              <div
                className={`h-3 w-3 shrink-0 rounded-full ${getCargoColor(usuario.cargo)}`}
              />
              <span>{getCargoLabel(usuario.cargo)}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive"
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
          className="h-12 min-h-[48px] rounded-xl border-border px-4"
          onClick={() => logout()}
        >
          <LogOut className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Sair</span>
        </Button>
      </div>
    </div>
  );
}
