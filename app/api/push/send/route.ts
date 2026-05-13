import { NextRequest, NextResponse } from 'next/server';
import webpush from 'web-push';

// Configurar VAPID keys
// Em produção, use variáveis de ambiente
const vapidKeys = {
  publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || 
    'BEH4wUuzJOMQD3J9bBDdiqGC-1z7VRsZnk4csuSBOCaDOo-sMnhPGPoTgCiU4mPUC6a8zJ3hiAwlClSKKqRPrZw',
  privateKey: process.env.VAPID_PRIVATE_KEY || 
    'XXA_ilX2SuduO3a0KCuRL_EmeRiMkvwQzOi0Il6S9ys'
};

webpush.setVapidDetails(
  'mailto:admin@exemplo.com',
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscription, title, body: notificationBody, url, tag } = body;

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription é obrigatória' },
        { status: 400 }
      );
    }

    const payload = JSON.stringify({
      title: title || 'Controle de Vendas',
      body: notificationBody || 'Nova notificação',
      url: url || '/',
      tag: tag || 'default'
    });

    await webpush.sendNotification(subscription, payload);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao enviar notificação push:', error);
    
    // Se a subscription expirou ou é inválida
    if ((error as { statusCode?: number }).statusCode === 410) {
      return NextResponse.json(
        { error: 'Subscription expirada', expired: true },
        { status: 410 }
      );
    }

    return NextResponse.json(
      { error: 'Erro ao enviar notificação' },
      { status: 500 }
    );
  }
}
