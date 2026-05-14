'use client';

import { useEffect, useState } from 'react';
import { Bell, Plus, RefreshCw, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { NovaMetaModal } from './nova-meta-modal';

interface TopbarProps {
  onOpenNewMeta?: () => void;
}

export function Topbar({ onOpenNewMeta }: TopbarProps) {
  const [currentTime, setCurrentTime] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const clearNotifications = useStore((state) => state.clearNotifications);
  const remessaAtiva = useStore((state) => state.remessaAtiva);
  const setShowRemessaModal = useStore((state) => state.setShowRemessaModal);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      });
      setCurrentTime(formatted);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenModal = () => {
    if (onOpenNewMeta) {
      onOpenNewMeta();
    } else {
      setIsModalOpen(true);
    }
  };

  return (
    <>
      <header className="bg-[var(--nex-bg2)] border-b border-[var(--border)] px-7 py-4 flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Painel Administrativo</h1>
          <p className="text-xs text-[var(--nex-text3)] mt-0.5 font-mono">{currentTime}</p>
        </div>
        
        <div className="flex items-center gap-2.5">
          {/* Live Badge */}
          <div className="flex items-center gap-1.5 bg-[var(--nex-green)]/10 text-[var(--nex-green)] border border-[var(--nex-green)]/25 rounded-full px-3 py-1.5 text-xs font-semibold font-mono">
            <span className="w-1.5 h-1.5 bg-[var(--nex-green)] rounded-full animate-pulse"></span>
            TEMPO REAL
          </div>
          
          <Button
            variant="outline"
            size="sm"
            className="bg-transparent text-[var(--nex-text2)] border-[var(--input)] hover:bg-[var(--nex-bg3)] hover:text-[var(--nex-text)]"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Atualizar
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={clearNotifications}
            className="bg-transparent text-[var(--nex-text2)] border-[var(--input)] hover:bg-[var(--nex-bg3)] hover:text-[var(--nex-text)]"
          >
            <Bell className="w-3.5 h-3.5 mr-1.5" />
            Limpar
          </Button>
          
          {remessaAtiva ? (
            <Button
              size="sm"
              onClick={() => setShowRemessaModal(true)}
              className="bg-[#38d9a9] hover:bg-[#2dbe91] text-[#0d0d10]"
            >
              <Package className="w-3.5 h-3.5 mr-1.5" />
              Remessa #{remessaAtiva.remessaNum}
              <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-[#0d0d10] animate-pulse" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleOpenModal}
              className="bg-[var(--nex-red)] hover:bg-[#c53030] text-white"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Nova meta
            </Button>
          )}
        </div>
      </header>

      <NovaMetaModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
}
