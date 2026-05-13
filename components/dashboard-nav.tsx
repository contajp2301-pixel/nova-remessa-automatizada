"use client";

import type { LucideIcon } from "lucide-react";
import {
  ShoppingCart,
  Repeat,
  PieChart,
  Radio,
  Users,
} from "lucide-react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  value: string;
  label: string;
  icon: LucideIcon;
  show: boolean;
  /** Destaque visual (ex.: operações) */
  accent?: boolean;
}

interface DashboardNavProps {
  items: DashboardNavItem[];
  active: string;
  onSelect: (value: string) => void;
}

export function DashboardNav({ items, active, onSelect }: DashboardNavProps) {
  const visible = items.filter((i) => i.show);
  const cols = Math.min(visible.length, 5);

  return (
    <>
      {/* Desktop / tablet: tabs horizontais */}
      <div className="hidden md:block mb-6">
        <TabsList
          className={cn(
            "grid h-auto w-full gap-1 rounded-xl border border-border/60 bg-card/90 p-1.5 shadow-inner backdrop-blur-sm",
            cols <= 3 && "grid-cols-3",
            cols === 4 && "grid-cols-4",
            cols >= 5 && "grid-cols-5"
          )}
        >
          {visible.map((item) => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              className={cn(
                "rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all data-[state=active]:shadow-md",
                item.accent
                  ? "data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                  : "data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              )}
            >
              <span className="flex items-center justify-center gap-2">
                <item.icon className="h-4 w-4 shrink-0 opacity-90" />
                <span className="truncate">{item.label}</span>
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {/* Mobile: navegação inferior */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border/80 bg-[#0b0f14]/95 backdrop-blur-md pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 px-2 shadow-[0_-8px_32px_rgba(0,0,0,0.35)]"
        aria-label="Navegação principal"
      >
        <div
          className={cn(
            "mx-auto grid max-w-lg gap-1",
            cols <= 3 && "grid-cols-3",
            cols === 4 && "grid-cols-4",
            cols >= 5 && "grid-cols-5"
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
                  "flex min-h-[3.5rem] flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-medium transition-colors",
                  isActive
                    ? item.accent
                      ? "bg-teal-600/90 text-white"
                      : "bg-primary text-primary-foreground"
                    : "text-muted-foreground active:bg-muted/30"
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="leading-tight text-center line-clamp-2 px-0.5">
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
    { value: "reinvestimentos", label: "Reinvest.", icon: Repeat },
    { value: "resumo", label: "Resumo", icon: PieChart },
    { value: "operacoes", label: "Operações", icon: Radio, accent: true },
    { value: "membros", label: "Equipe", icon: Users },
  ];
}
