'use client';

import { cn } from '@/lib/utils';
import { useStore } from '@/lib/store';
import { 
  BarChart3, 
  Zap, 
  Gamepad2, 
  Store, 
  Key, 
  Shield,
  LogOut,
  User,
  RefreshCw,
  Users,
  DollarSign,
  Network,
  Target,
  Wallet,
  PlayCircle,
  UserCog
} from 'lucide-react';

interface SidebarProps {
  activePage: string;
  onPageChange: (page: string) => void;
}

const navItems = [
  { id: 'operador', label: 'Operador', icon: BarChart3 },
  { id: 'modo-operacao', label: 'Modo Operacao', icon: PlayCircle },
  { id: 'operadores', label: 'Operadores', icon: Users },
  { id: 'faturamento', label: 'Faturamento', icon: DollarSign },
  { id: 'redes', label: 'Redes', icon: Network },
  { id: 'metas', label: 'Metas', icon: Target },
  { id: 'custos', label: 'Custos', icon: Wallet },
  { id: 'performance', label: 'Performance', icon: Zap },
  { id: 'pix', label: 'Chaves PIX', icon: Key },
  { id: 'admin-usuarios', label: 'Usuarios', icon: UserCog, adminOnly: true },
];

export function Sidebar({ activePage, onPageChange }: SidebarProps) {
  const { currentUser, switchRole } = useStore();
  const isAdmin = currentUser.role === 'admin';
  
  return (
    <aside className="w-[220px] min-w-[220px] bg-[var(--nex-bg2)] border-r border-[var(--border)] flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 pb-6 border-b border-[var(--border)]">
        <div className="w-8 h-8 bg-[var(--nex-red)] rounded-lg flex items-center justify-center text-white font-bold">
          N
        </div>
        <div className="text-[15px] font-bold tracking-tight">
          Nex<span className="text-[var(--nex-red)]">Control</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          // Hide admin-only items for non-admins
          if ('adminOnly' in item && item.adminOnly && !isAdmin) return null;
          
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={cn(
                "w-full flex items-center gap-2.5 px-5 py-2.5 text-[13.5px] font-medium transition-all border-l-2",
                activePage === item.id
                  ? "text-[var(--nex-text)] bg-white/5 border-l-[var(--nex-red)]"
                  : "text-[var(--nex-text2)] hover:text-[var(--nex-text)] hover:bg-white/[0.03] border-l-transparent"
              )}
            >
              <Icon className="w-4 h-4 opacity-70" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* User Info */}
      <div className="mt-auto p-5 border-t border-[var(--border)]">
        {/* Role Badge */}
        <button
          onClick={switchRole}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-lg mb-3 transition-all",
            isAdmin 
              ? "bg-[var(--nex-red)]/10 border border-[var(--nex-red)]/30 hover:bg-[var(--nex-red)]/20" 
              : "bg-[var(--nex-blue)]/10 border border-[var(--nex-blue)]/30 hover:bg-[var(--nex-blue)]/20"
          )}
        >
          <div className="flex items-center gap-2">
            {isAdmin ? (
              <Shield className="w-4 h-4 text-[var(--nex-red)]" />
            ) : (
              <User className="w-4 h-4 text-[var(--nex-blue)]" />
            )}
            <span className={cn(
              "text-[11px] font-bold",
              isAdmin ? "text-[var(--nex-red)]" : "text-[var(--nex-blue)]"
            )}>
              {isAdmin ? 'ADMINISTRADOR' : 'OPERADOR'}
            </span>
          </div>
          <RefreshCw className="w-3.5 h-3.5 text-[var(--nex-text3)]" />
        </button>
        
        <div className="flex items-center gap-2.5 mb-3">
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0",
            isAdmin 
              ? "bg-gradient-to-br from-[var(--nex-red)] to-[#f6884e]"
              : "bg-gradient-to-br from-[var(--nex-blue)] to-[#63b3ed]"
          )}>
            {currentUser.nome.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--nex-text)] truncate">
              {currentUser.nome.length > 22 ? currentUser.nome.slice(0, 22) + '...' : currentUser.nome}
            </div>
            <div className="text-[11px] text-[var(--nex-text3)]">
              {currentUser.email}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[var(--nex-text3)] mb-3">
          <span className="w-2 h-2 bg-[var(--nex-green)] rounded-full"></span>
          PRO ativo
        </div>
        <button className="flex items-center gap-2 text-[var(--nex-text2)] hover:text-[var(--nex-text)] text-xs transition-colors">
          <LogOut className="w-3.5 h-3.5" />
          Sair
        </button>
      </div>
    </aside>
  );
}
