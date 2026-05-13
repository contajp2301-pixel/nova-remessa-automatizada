"use client";

import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface MobileWorkspaceDrawerProps {
  children: React.ReactNode;
}

/**
 * Menu mobile dedicado: agrupa operações, push e notificações
 * (evita topbar espremida no celular).
 */
export function MobileWorkspaceDrawer({ children }: MobileWorkspaceDrawerProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Abrir menu de ferramentas"
          className={cn(
            "h-11 w-11 shrink-0 rounded-xl border-white/10 bg-white/[0.04] shadow-sm",
            "transition-all duration-200 hover:border-white/15 hover:bg-white/[0.07] active:scale-[0.98]"
          )}
        >
          <Menu className="h-5 w-5 text-foreground" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[min(100%,420px)] border-l border-white/10 bg-zinc-950/95 p-0 backdrop-blur-xl sm:max-w-md"
      >
        <SheetHeader className="border-b border-white/10 px-6 py-5 text-left">
          <SheetTitle className="text-lg font-semibold tracking-tight">
            Ferramentas
          </SheetTitle>
          <p className="text-sm font-normal text-muted-foreground">
            Operações, alertas e notificações da equipe.
          </p>
        </SheetHeader>
        <ScrollArea className="h-[calc(100dvh-7rem)]">
          <div className="flex flex-col gap-8 px-6 py-6">{children}</div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
