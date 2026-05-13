"use client";

import type { LucideIcon } from "lucide-react";
import {
  ShoppingCart,
  Repeat,
  PieChart,
  Radio,
  Users,
  ScrollText,
} from "lucide-react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  value: string;
  label: string;
  icon: LucideIcon;
  show: boolean;
  accent?: boolean;
}

interface DashboardNavProps {
  items: DashboardNavItem[];
  active: string;
  onSelect: (value: string) => void;
}

export function DashboardNav({ items, active, onSelect }: DashboardNavProps) {
  const visible = items.filter((i) => i.show);
  const cols = visible.length;

  return (
    <>
      {/* Desktop / tablet */}
      <TabsList
        className={cn(
          "mb-8 hidden h-auto w-full gap-1.5 rounded-2xl border border-white/[0.08] bg-black/25 p-1.5 shadow-inner backdrop-blur-md md:grid",
          cols <= 3 && "grid-cols-3",
          cols === 4 && "grid-cols-4",
          cols === 5 && "grid-cols-5",
          cols >= 6 && "grid-cols-6"
        )}
      >
        {visible.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className={cn(
              "group relative rounded-xl px-2 py-2.5 text-[10px] font-medium leading-tight text-muted-foreground sm:px-3 sm:py-3 sm:text-xs lg:text-sm",
              "transition-all duration-200 ease-out",
              "hover:text-foreground data-[state=inactive]:hover:bg-white/[0.04]",
              "data-[state=active]:text-white data-[state=active]:shadow-md",
              item.accent
                ? "data-[state=active]:bg-gradient-to-br data-[state=active]:from-teal-500 data-[state=active]:to-emerald-600 data-[state=active]:shadow-teal-500/25"
                : "data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary data-[state=active]:to-indigo-600 data-[state=active]:shadow-primary/25"
            )}
          >
            <span className="relative z-10 flex flex-col items-center gap-1.5 sm:flex-row sm:gap-2">
              <item.icon className="h-4 w-4 shrink-0 opacity-80 transition-transform duration-200 group-data-[state=active]:scale-110 group-data-[state=active]:opacity-100" />
              <span className="truncate">{item.label}</span>
            </span>
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Mobile: dock flutuante */}
      <nav
        className={cn(
          "md:hidden fixed bottom-4 left-3 right-3 z-50 mx-auto max-w-lg",
          "rounded-2xl border border-white/10 bg-zinc-950/90 p-2 shadow-[0_12px_48px_-8px_rgba(0,0,0,0.65)] backdrop-blur-xl",
          "pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        )}
        aria-label="Navegação principal"
      >
        <div
          className={cn(
            "grid gap-1",
            cols <= 3 && "grid-cols-3",
            cols === 4 && "grid-cols-4",
            cols === 5 && "grid-cols-5",
            cols >= 6 && "grid-cols-3"
          )}
        >
          {visible.map((item) => {
            const isActive = active === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onSelect(item.value)}
                className={cn(
                  "flex min-h-[3.75rem] flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[9px] font-semibold uppercase leading-tight tracking-wide transition-all duration-200 active:scale-[0.97] sm:text-[10px]",
                  isActive
                    ? item.accent
                      ? "bg-gradient-to-b from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-500/20"
                      : "bg-gradient-to-b from-primary to-indigo-600 text-white shadow-lg shadow-primary/25"
                    : "text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-300"
                )}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-transform duration-200",
                    isActive && "scale-110"
                  )}
                />
                <span className="line-clamp-2 text-center leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export function dashboardNavItems(): Omit<DashboardNavItem, "show">[] {
  return [
    { value: "vendas", label: "Vendas", icon: ShoppingCart },
    { value: "reinvestimentos", label: "Reinvestimentos", icon: Repeat },
    { value: "resumo", label: "Resumo de Lucro", icon: PieChart },
    { value: "operacoes", label: "Operações", icon: Radio, accent: true },
    { value: "equipe", label: "Equipe", icon: Users },
    { value: "logs", label: "Logs", icon: ScrollText },
  ];
}
