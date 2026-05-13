"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bell, Play, Square, Clock, DollarSign, X, Check, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getCargoColor } from "@/contexts/auth-context";
import type { Notificacao } from "@/lib/types";

interface NotificationsPanelProps {
  notificacoes: Notificacao[];
  onMarcarLida: (id: string) => void;
  onMarcarTodasLidas: () => void;
}

export function NotificationsPanel({
  notificacoes,
  onMarcarLida,
  onMarcarTodasLidas,
}: NotificationsPanelProps) {
  const [open, setOpen] = useState(false);
  
  const naoLidas = notificacoes.filter((n) => !n.lida).length;
  const notificacoesOrdenadas = [...notificacoes].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatTime = (timestamp: string) => {
    return format(new Date(timestamp), "HH:mm", { locale: ptBR });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="relative h-10 w-10 rounded-xl text-muted-foreground transition-colors duration-200 hover:bg-white/[0.06] hover:text-foreground"
        >
          <Bell className="h-5 w-5" />
          {naoLidas > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
              {naoLidas > 9 ? "9+" : naoLidas}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(100vw-2rem,24rem)] overflow-hidden rounded-2xl border border-white/10 bg-popover/95 p-0 shadow-2xl backdrop-blur-xl"
        align="end"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Notificações</h3>
            {naoLidas > 0 && (
              <Badge className="bg-red-500 text-white text-xs">{naoLidas}</Badge>
            )}
          </div>
          {naoLidas > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-primary hover:bg-white/[0.06] hover:text-primary"
              onClick={onMarcarTodasLidas}
            >
              <CheckCheck className="h-4 w-4 mr-1" />
              Marcar todas
            </Button>
          )}
        </div>

        {/* Lista de Notificações */}
        <div className="max-h-96 overflow-y-auto">
          {notificacoesOrdenadas.length > 0 ? (
            notificacoesOrdenadas.map((notif) => (
              <div
                key={notif.id}
                className={`border-b border-white/10 p-4 transition-colors duration-200 ${
                  notif.lida ? "bg-transparent" : "bg-white/[0.03]"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div
                    className={`w-10 h-10 rounded-full ${getCargoColor(notif.cargo)} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}
                  >
                    {notif.usuarioNome
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>

                  {/* Conteúdo */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {notif.tipo === "inicio_operacoes" ? (
                        <Play className="h-4 w-4 text-green-400" />
                      ) : (
                        <Square className="h-4 w-4 text-red-400" />
                      )}
                      <span className="truncate text-sm font-medium text-foreground">
                        {notif.usuarioNome}
                      </span>
                      {!notif.lida && (
                        <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                      )}
                    </div>

                    <p className="mb-2 text-sm text-muted-foreground">
                      {notif.tipo === "inicio_operacoes"
                        ? "Iniciou as operações do dia"
                        : "Encerrou as operações do dia"}
                    </p>

                    {/* Detalhes do encerramento */}
                    {notif.tipo === "fim_operacoes" && (
                      <div className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Vendas realizadas:</span>
                          <span className="font-medium text-foreground">
                            {notif.quantidadeVendas || 0}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Total em vendas:</span>
                          <span className="text-green-400 font-medium">
                            {formatCurrency(notif.totalVendas || 0)}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Reinvestimentos:</span>
                          <span className="text-amber-400 font-medium">
                            {formatCurrency(notif.totalReinvestido || 0)}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2 text-xs">
                          <span className="font-medium text-foreground">Lucro final:</span>
                          <span
                            className={`font-bold ${
                              (notif.lucroFinal || 0) >= 0
                                ? "text-green-400"
                                : "text-red-400"
                            }`}
                          >
                            {formatCurrency(notif.lucroFinal || 0)}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Horário */}
                    <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatTime(notif.timestamp)}
                    </div>
                  </div>

                  {/* Ação */}
                  {!notif.lida && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto rounded-lg p-2 text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
                      onClick={() => onMarcarLida(notif.id)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-10 text-center">
              <Bell className="mx-auto mb-3 h-12 w-12 text-muted-foreground/40" />
              <p className="text-muted-foreground">Nenhuma notificação</p>
              <p className="mt-1 text-sm text-muted-foreground/80">
                As notificações aparecerão aqui
              </p>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
