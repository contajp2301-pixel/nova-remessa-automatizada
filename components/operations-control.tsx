"use client";

import { useState } from "react";
import { Play, Square, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface OperationsControlProps {
  operacoesAtivas: boolean;
  inicioTimestamp?: string;
  totalVendasDia: number;
  quantidadeVendasDia: number;
  totalReinvestidoDia: number;
  onIniciarOperacoes: () => void;
  onEncerrarOperacoes: () => void;
}

export function OperationsControl({
  operacoesAtivas,
  inicioTimestamp,
  totalVendasDia,
  quantidadeVendasDia,
  totalReinvestidoDia,
  onIniciarOperacoes,
  onEncerrarOperacoes,
}: OperationsControlProps) {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const lucroFinal = totalVendasDia * 0.7 - totalReinvestidoDia;

  const handleEncerrar = () => {
    setShowConfirmDialog(true);
  };

  const confirmEncerrar = () => {
    onEncerrarOperacoes();
    setShowConfirmDialog(false);
  };

  return (
    <>
      {operacoesAtivas ? (
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          {/* Indicador de operações ativas */}
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-sm font-medium text-green-400">Operações ativas</span>
            {inicioTimestamp && (
              <span className="text-xs text-green-400/70">
                desde {format(new Date(inicioTimestamp), "HH:mm", { locale: ptBR })}
              </span>
            )}
          </div>

          <Button
            onClick={handleEncerrar}
            size="lg"
            className="min-h-[48px] w-full gap-2 bg-red-500 text-white hover:bg-red-600 sm:w-auto"
          >
            <Square className="h-5 w-5" />
            Encerrar operações
          </Button>
        </div>
      ) : (
        <Button
          onClick={onIniciarOperacoes}
          size="lg"
          className="min-h-[48px] w-full gap-2 bg-green-500 text-white hover:bg-green-600 sm:w-auto"
        >
          <Play className="h-5 w-5" />
          Iniciar operações
        </Button>
      )}

      {/* Dialog de confirmação */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="bg-[#1a2332] border-[#2d3748]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Encerrar Operações do Dia?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Você está prestes a encerrar suas operações. Confira o resumo do dia:
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Resumo do dia */}
          <div className="bg-[#0f1419] rounded-lg p-4 space-y-3 my-4">
            <div className="flex justify-between">
              <span className="text-gray-400">Vendas realizadas:</span>
              <span className="text-white font-medium">{quantidadeVendasDia}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total em vendas:</span>
              <span className="text-green-400 font-medium">
                {formatCurrency(totalVendasDia)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Após desconto (30%):</span>
              <span className="text-blue-400 font-medium">
                {formatCurrency(totalVendasDia * 0.7)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total reinvestido:</span>
              <span className="text-amber-400 font-medium">
                {formatCurrency(totalReinvestidoDia)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#2d3748] pt-3">
              <span className="text-white font-semibold">Lucro final:</span>
              <span
                className={`font-bold text-lg ${
                  lucroFinal >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {formatCurrency(lucroFinal)}
              </span>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel className="bg-[#2d3748] text-white border-[#2d3748] hover:bg-[#374151] hover:text-white">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmEncerrar}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Confirmar Encerramento
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
