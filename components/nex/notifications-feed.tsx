'use client';

import { useStore } from '@/lib/store';
import { notifTypeConfig, casaColors } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, User } from 'lucide-react';

function formatBRL(value: number) {
  return 'R$ ' + value.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function NotificationsFeed() {
  const { getFilteredNotifications, notifCount, currentUser } = useStore();
  const notifications = getFilteredNotifications();
  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="bg-[var(--nex-bg3)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <div className="text-[13.5px] font-bold flex items-center gap-2">
            {isAdmin ? (
              <>
                <Shield className="w-4 h-4 text-[var(--nex-red)]" />
                Movimentacoes em Tempo Real
              </>
            ) : (
              <>
                <User className="w-4 h-4 text-[var(--nex-blue)]" />
                Suas Remessas
              </>
            )}
          </div>
          <div className="text-[11px] text-[var(--nex-text3)] mt-0.5">
            {isAdmin 
              ? 'Depositos, saques, baus e remessas — visao admin'
              : 'Apenas suas remessas pessoais aparecem aqui'
            }
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn(
            "px-2 py-1 rounded-md text-[10px] font-bold",
            isAdmin 
              ? "bg-[var(--nex-red)]/10 text-[var(--nex-red)]" 
              : "bg-[var(--nex-blue)]/10 text-[var(--nex-blue)]"
          )}>
            {isAdmin ? 'ADMIN' : 'OPERADOR'}
          </span>
          <span className="px-2 py-1 rounded-md bg-[var(--nex-green)]/10 text-[var(--nex-green)] text-[11px] font-semibold font-mono">
            {notifications.length} itens
          </span>
        </div>
      </div>
      
      <ScrollArea className="h-[440px]">
        <div className="divide-y divide-[var(--border)]">
          {notifications.length === 0 ? (
            <div className="px-5 py-8 text-center text-[var(--nex-text3)] text-sm">
              Nenhuma movimentação ainda...
            </div>
          ) : (
            notifications.map((notif) => {
              const config = notifTypeConfig[notif.type];
              const casaColor = casaColors[notif.casa] || 'var(--nex-text3)';
              
              return (
                <div 
                  key={notif.id}
                  className="flex gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors animate-in slide-in-from-top-2 duration-300"
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0",
                    config.bgClass
                  )}>
                    {config.icon}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-semibold truncate">
                      {config.label} — {notif.conta}{' '}
                      <span 
                        className="text-[11px] font-bold"
                        style={{ color: casaColor }}
                      >
                        [{notif.casa}]
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[var(--nex-text2)] mt-0.5">
                      {notif.desc}
                    </div>
                    <div className="text-[10.5px] text-[var(--nex-text3)] mt-1 font-mono">
                      {notif.time} · Remessa #{notif.remessa}
                    </div>
                  </div>
                  
                  <div className="text-right self-center">
                    <div className={cn(
                      "text-[13px] font-bold font-mono whitespace-nowrap",
                      config.textClass
                    )}>
                      {notif.type === 'saq' || notif.type === 'bau' || notif.type === 'sucesso' ? '+' : ''}
                      {notif.type === 'alerta' ? '-' : ''}
                      {formatBRL(Math.abs(notif.valor))}
                    </div>
                    {notif.mediaPorConta !== undefined && (
                      <div className="text-[9px] text-[var(--nex-text3)] font-mono mt-0.5">
                        R${notif.mediaPorConta.toFixed(2)}/conta
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
