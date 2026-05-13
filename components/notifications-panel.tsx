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
          className="relative text-gray-400 hover:text-white hover:bg-[#2d3748]"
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
        className="w-96 p-0 bg-[#1a2332] border-[#2d3748]"
        align="end"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#2d3748]">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-400" />
            <h3 className="font-semibold text-white">Notificações</h3>
            {naoLidas > 0 && (
              <Badge className="bg-red-500 text-white text-xs">{naoLidas}</Badge>
            )}
          </div>
          {naoLidas > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-blue-400 hover:text-blue-300 hover:bg-[#2d3748]"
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
                className={`p-4 border-b border-[#2d3748] transition-colors ${
                  notif.lida ? "bg-[#1a2332]" : "bg-[#1e293b]"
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
                      <span className="text-sm font-medium text-white truncate">
                        {notif.usuarioNome}
                      </span>
                      {!notif.lida && (
                        <span className="w-2 h-2 bg-blue-400 rounded-full" />
                      )}
                    </div>

                    <p className="text-sm text-gray-300 mb-2">
                      {notif.tipo === "inicio_operacoes"
                        ? "Iniciou as operações do dia"
                        : "Encerrou as operações do dia"}
                    </p>

                    {/* Detalhes do encerramento */}
                    {notif.tipo === "fim_operacoes" && (
                      <div className="bg-[#0f1419] rounded-lg p-3 space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-400">Vendas realizadas:</span>
                          <span className="text-white font-medium">
                            {notif.quantidadeVendas || 0}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-400">Total em vendas:</span>
                          <span className="text-green-400 font-medium">
                            {formatCurrency(notif.totalVendas || 0)}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-400">Reinvestimentos:</span>
                          <span className="text-amber-400 font-medium">
                            {formatCurrency(notif.totalReinvestido || 0)}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs border-t border-[#2d3748] pt-2">
                          <span className="text-gray-300 font-medium">Lucro final:</span>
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
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      {formatTime(notif.timestamp)}
                    </div>
                  </div>

                  {/* Ação */}
                  {!notif.lida && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-white hover:bg-[#2d3748] p-1 h-auto"
                      onClick={() => onMarcarLida(notif.id)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center">
              <Bell className="h-12 w-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">Nenhuma notificação</p>
              <p className="text-gray-500 text-sm">
                As notificações aparecerão aqui
              </p>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
