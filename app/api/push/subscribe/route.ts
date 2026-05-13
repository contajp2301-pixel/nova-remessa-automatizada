import { NextRequest, NextResponse } from 'next/server';

// Em produção, salvar em banco de dados
// Por enquanto, usamos uma variável em memória (reseta quando o servidor reinicia)
// Para persistência real, integre com Supabase, Neon, etc.

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscription, userId, cargo } = body;

    if (!subscription || !userId) {
      return NextResponse.json(
        { error: 'Subscription e userId são obrigatórios' },
        { status: 400 }
      );
    }

    // Aqui você salvaria no banco de dados
    // Por exemplo com Supabase:
    // await supabase.from('push_subscriptions').upsert({ userId, cargo, subscription })

    console.log(`Nova subscription registrada para usuário ${userId} (${cargo})`);

    return NextResponse.json({ 
      success: true,
      message: 'Subscription registrada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao registrar subscription:', error);
    return NextResponse.json(
      { error: 'Erro ao registrar subscription' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'userId é obrigatório' },
        { status: 400 }
      );
    }

    // Aqui você removeria do banco de dados
    console.log(`Subscription removida para usuário ${userId}`);

    return NextResponse.json({ 
      success: true,
      message: 'Subscription removida com sucesso'
    });
  } catch (error) {
    console.error('Erro ao remover subscription:', error);
    return NextResponse.json(
      { error: 'Erro ao remover subscription' },
      { status: 500 }
    );
  }
}
