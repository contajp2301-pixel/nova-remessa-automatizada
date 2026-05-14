'use client';

import { useStore } from '@/lib/store';
import { X, AlertTriangle, PartyPopper, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { useEffect, useState } from 'react';

export function ToastNotifications() {
  const { toasts, removeToast } = useStore();

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col-reverse gap-3 max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

interface ToastItemProps {
  toast: {
    id: string;
    type: 'alerta' | 'sucesso' | 'info' | 'fim';
    title: string;
    message: string;
    valor?: number;
    mediaPorConta?: number;
    mediaPorRemessa?: number;
    mediaTotal?: number;
    casa?: string;
    remessaNum?: number;
  };
  onClose: () => void;
}

function ToastItem({ toast, onClose }: ToastItemProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    requestAnimationFrame(() => setIsVisible(true));
    
    // Start progress bar animation
    const startTime = Date.now();
    const duration = 6000;
    
    const animateProgress = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      
      if (remaining > 0) {
        requestAnimationFrame(animateProgress);
      }
    };
    
    requestAnimationFrame(animateProgress);
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(onClose, 300);
  };

  const getConfig = () => {
    switch (toast.type) {
      case 'alerta':
        return {
          icon: <TrendingDown className="w-5 h-5" />,
          iconBg: 'bg-[#e53e3e]/15',
          iconColor: 'text-[#e53e3e]',
          borderColor: 'border-l-[#e53e3e]',
          progressColor: 'bg-[#e53e3e]',
          glow: 'shadow-[0_0_40px_rgba(229,62,62,0.2)]',
        };
      case 'sucesso':
        return {
          icon: <TrendingUp className="w-5 h-5" />,
          iconBg: 'bg-[#38d9a9]/15',
          iconColor: 'text-[#38d9a9]',
          borderColor: 'border-l-[#38d9a9]',
          progressColor: 'bg-[#38d9a9]',
          glow: 'shadow-[0_0_40px_rgba(56,217,169,0.2)]',
        };
      case 'fim':
        return {
          icon: <BarChart3 className="w-5 h-5" />,
          iconBg: 'bg-[#63b3ed]/15',
          iconColor: 'text-[#63b3ed]',
          borderColor: 'border-l-[#63b3ed]',
          progressColor: 'bg-[#63b3ed]',
          glow: 'shadow-[0_0_40px_rgba(99,179,237,0.2)]',
        };
      default:
        return {
          icon: <TrendingUp className="w-5 h-5" />,
          iconBg: 'bg-[#f6ad55]/15',
          iconColor: 'text-[#f6ad55]',
          borderColor: 'border-l-[#f6ad55]',
          progressColor: 'bg-[#f6ad55]',
          glow: 'shadow-[0_0_40px_rgba(246,173,85,0.2)]',
        };
    }
  };

  const config = getConfig();

  return (
    <div
      className={`
        relative bg-[#151518] border border-[rgba(255,255,255,0.08)] border-l-4 ${config.borderColor}
        rounded-xl overflow-hidden min-w-[320px] ${config.glow}
        transform transition-all duration-300 ease-out
        ${isVisible && !isExiting ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-full opacity-0 scale-95'}
      `}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-start gap-3">
          <div className={`shrink-0 w-10 h-10 rounded-xl ${config.iconBg} ${config.iconColor} flex items-center justify-center`}>
            {config.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white truncate">{toast.title}</h4>
                {toast.casa && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/10 text-white/80">
                    {toast.casa}
                  </span>
                )}
              </div>
              <button
                onClick={handleClose}
                className="shrink-0 text-[#6b6b7a] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#6b6b7a] mt-0.5 line-clamp-2">{toast.message}</p>
            {toast.remessaNum && (
              <p className="text-[10px] text-[#4a4a5a] mt-1 font-mono">Remessa #{toast.remessaNum}</p>
            )}
          </div>
        </div>
      </div>

      {/* Value Display */}
      {toast.valor !== undefined && (
        <div className="px-4 pb-3">
          <div className={`
            inline-flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-lg font-bold
            ${toast.valor >= 0 
              ? 'bg-[#38d9a9]/10 text-[#38d9a9]' 
              : 'bg-[#e53e3e]/10 text-[#e53e3e]'}
          `}>
            {toast.valor >= 0 ? '+' : ''}R$ {Math.abs(toast.valor).toFixed(2)}
          </div>
          
          {/* Media por conta */}
          {toast.mediaPorConta !== undefined && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[11px] text-[#6b6b7a] uppercase tracking-wider">Media por conta:</span>
              <span className={`text-sm font-bold font-mono ${
                toast.mediaPorConta <= 5 ? 'text-[#38d9a9]' :
                toast.mediaPorConta <= 10 ? 'text-[#f6ad55]' :
                toast.mediaPorConta <= 14 ? 'text-[#ed8936]' :
                'text-[#e53e3e]'
              }`}>
                R$ {toast.mediaPorConta.toFixed(2)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Media Total for fim-operacao */}
      {toast.type === 'fim' && toast.mediaTotal !== undefined && (
        <div className="mx-4 mb-3 p-3 rounded-lg bg-[#1a1a1f] border border-[rgba(255,255,255,0.06)]">
          <div className="text-[10px] text-[#6b6b7a] uppercase tracking-wider mb-1">Media Total da Operacao</div>
          <div className={`text-xl font-bold font-mono ${
            toast.mediaTotal <= 5 ? 'text-[#38d9a9]' :
            toast.mediaTotal <= 10 ? 'text-[#f6ad55]' :
            toast.mediaTotal <= 14 ? 'text-[#ed8936]' :
            'text-[#e53e3e]'
          }`}>
            R$ {toast.mediaTotal.toFixed(2)}/conta
          </div>
          {toast.mediaPorRemessa !== undefined && (
            <div className="text-xs text-[#6b6b7a] mt-1 font-mono">
              R$ {toast.mediaPorRemessa.toFixed(2)}/remessa
            </div>
          )}
        </div>
      )}

      {/* Progress bar */}
      <div className="h-1 bg-[rgba(255,255,255,0.05)]">
        <div 
          className={`h-full ${config.progressColor} transition-none`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
