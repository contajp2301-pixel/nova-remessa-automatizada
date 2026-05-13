"use client";

import { useState, useEffect } from "react";
import { Bell, BellOff, Smartphone, Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  registerServiceWorker,
  requestNotificationPermission,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
  getExistingSubscription,
} from "@/lib/push-notifications";
import type { Usuario } from "@/lib/types";

interface PushNotificationSettingsProps {
  usuario: Usuario;
  onSubscriptionChange?: (subscription: PushSubscription | null) => void;
}

export function PushNotificationSettings({ 
  usuario, 
  onSubscriptionChange 
}: PushNotificationSettingsProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [open, setOpen] = useState(false);
  const [testSent, setTestSent] = useState(false);

  useEffect(() => {
    // Verificar suporte
    const checkSupport = async () => {
      const supported = 'serviceWorker' in navigator && 'PushManager' in window;
      setIsSupported(supported);

      if (supported) {
        setPermission(Notification.permission);
        
        const reg = await registerServiceWorker();
        if (reg) {
          setRegistration(reg);
          const existingSub = await getExistingSubscription(reg);
          setSubscription(existingSub);
        }
      }
    };

    checkSupport();
  }, []);

  const handleSubscribe = async () => {
    if (!registration) return;
    
    setIsLoading(true);
    try {
      // Pedir permissão
      const perm = await requestNotificationPermission();
      setPermission(perm);

      if (perm !== "granted") {
        alert("Você precisa permitir notificações para receber alertas no celular.");
        setIsLoading(false);
        return;
      }

      // Criar subscription
      const sub = await subscribeToPushNotifications(registration);
      if (sub) {
        setSubscription(sub);
        onSubscriptionChange?.(sub);

        // Registrar no servidor
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscription: sub.toJSON(),
            userId: usuario.id,
            cargo: usuario.cargo
          })
        });
      }
    } catch (error) {
      console.error('Erro ao ativar notificações:', error);
    }
    setIsLoading(false);
  };

  const handleUnsubscribe = async () => {
    if (!registration) return;
    
    setIsLoading(true);
    try {
      const success = await unsubscribeFromPushNotifications(registration);
      if (success) {
        setSubscription(null);
        onSubscriptionChange?.(null);

        // Remover do servidor
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: usuario.id })
        });
      }
    } catch (error) {
      console.error('Erro ao desativar notificações:', error);
    }
    setIsLoading(false);
  };

  const handleTestNotification = async () => {
    if (!subscription) return;

    setIsLoading(true);
    try {
      await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          title: 'Teste de Notificação',
          body: `Olá ${usuario.nome}! As notificações estão funcionando corretamente.`,
          tag: 'test'
        })
      });
      setTestSent(true);
      setTimeout(() => setTestSent(false), 3000);
    } catch (error) {
      console.error('Erro ao enviar notificação de teste:', error);
    }
    setIsLoading(false);
  };

  if (!isSupported) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`relative ${subscription ? 'text-green-400' : 'text-gray-400'} hover:text-white`}
        >
          <Smartphone className="h-5 w-5" />
          {subscription && (
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-green-500 rounded-full" />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-[#1a2332] border-[#2d3748] text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Notificações no Celular
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Receba notificações push quando funcionários iniciarem ou encerrarem operações
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Status */}
          <div className="flex items-center justify-between p-3 bg-[#0f1419] rounded-lg">
            <div className="flex items-center gap-3">
              {subscription ? (
                <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-green-400" />
                </div>
              ) : (
                <div className="h-10 w-10 rounded-full bg-gray-500/20 flex items-center justify-center">
                  <BellOff className="h-5 w-5 text-gray-400" />
                </div>
              )}
              <div>
                <p className="font-medium">
                  {subscription ? "Notificações Ativas" : "Notificações Desativadas"}
                </p>
                <p className="text-sm text-gray-400">
                  {subscription 
                    ? "Você receberá alertas no celular" 
                    : "Ative para receber alertas"}
                </p>
              </div>
            </div>
          </div>

          {/* Permissão negada */}
          {permission === "denied" && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              <p className="font-medium">Permissão negada</p>
              <p>Você precisa permitir notificações nas configurações do navegador.</p>
            </div>
          )}

          {/* Botões de ação */}
          <div className="flex gap-2">
            {subscription ? (
              <>
                <Button
                  onClick={handleTestNotification}
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : testSent ? (
                    <Check className="h-4 w-4 mr-2" />
                  ) : (
                    <Bell className="h-4 w-4 mr-2" />
                  )}
                  {testSent ? "Enviado!" : "Testar Notificação"}
                </Button>
                <Button
                  onClick={handleUnsubscribe}
                  disabled={isLoading}
                  variant="destructive"
                  className="flex-1"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <X className="h-4 w-4 mr-2" />
                  )}
                  Desativar
                </Button>
              </>
            ) : (
              <Button
                onClick={handleSubscribe}
                disabled={isLoading || permission === "denied"}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Bell className="h-4 w-4 mr-2" />
                )}
                Ativar Notificações Push
              </Button>
            )}
          </div>

          {/* Instruções */}
          <div className="text-xs text-gray-500 space-y-1">
            <p>• As notificações funcionam mesmo com o navegador fechado</p>
            <p>• Você será notificado quando funcionários iniciarem/encerrarem o dia</p>
            <p>• No celular, adicione o site à tela inicial para melhor experiência</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
