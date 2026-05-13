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
import { LogOut, User, ChevronDown } from "lucide-react";

export function UserHeader() {
  const { usuario, logout } = useAuth();

  if (!usuario) return null;

  return (
    <div className="flex items-center gap-4 pb-4 border-b border-[#2d3748]">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-white">Connect</h1>
        <p className="text-gray-400 text-sm">Músicas com I.A</p>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="flex items-center gap-3 h-auto p-2 hover:bg-[#2d3748]"
          >
            {usuario.imagemUrl ? (
              <img
                src={usuario.imagemUrl}
                alt={usuario.nome}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div
                className={`h-10 w-10 shrink-0 rounded-full ${getCargoColor(usuario.cargo)} flex items-center justify-center text-white font-bold text-sm`}
              >
                {usuario.avatar}
              </div>
            )}
            <div className="text-left hidden sm:block">
              <p className="text-white font-medium text-sm">{usuario.nome}</p>
              <p className="text-gray-400 text-xs">{getCargoLabel(usuario.cargo)}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-[#1a2332] border-[#2d3748]">
          <DropdownMenuLabel className="text-gray-400">Minha Conta</DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-[#2d3748]" />
          <DropdownMenuItem className="text-gray-300 focus:bg-[#2d3748] focus:text-white cursor-default">
            <User className="mr-2 h-4 w-4 shrink-0" />
            <span className="truncate">{usuario.email}</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="text-gray-300 focus:bg-[#2d3748] focus:text-white cursor-default">
            <div className={`mr-2 h-4 w-4 rounded-full ${getCargoColor(usuario.cargo)}`} />
            <span>{getCargoLabel(usuario.cargo)}</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-[#2d3748]" />
          <DropdownMenuItem
            className="text-red-400 focus:bg-red-500/10 focus:text-red-400 cursor-pointer"
            onClick={() => logout()}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sair</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="border-[#2d3748] text-gray-300 hover:bg-[#2d3748] hover:text-white shrink-0"
        onClick={() => logout()}
      >
        <LogOut className="h-4 w-4 sm:mr-2" />
        <span className="hidden sm:inline">Sair</span>
      </Button>
    </div>
  );
}
