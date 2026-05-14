import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { auth } from '@/lib/auth';

// GET - Listar convites (apenas admin)
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const supabase = await createAdminClient();

    // Verificar se o usuario atual e admin
    const { data: currentUser } = await supabase
      .from('app_users')
      .select('role')
      .eq('email', session.user.email)
      .single();

    if (currentUser?.role !== 'admin') {
      return NextResponse.json({ error: 'Apenas admins podem ver convites' }, { status: 403 });
    }

    const { data: invites, error } = await supabase
      .from('invites')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ invites });
  } catch (error) {
    console.error('Erro ao buscar convites:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// POST - Criar convite (apenas admin)
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const body = await req.json();
    const { role = 'operador' } = body;

    const supabase = await createAdminClient();

    // Verificar se o usuario atual e admin
    const { data: currentUser } = await supabase
      .from('app_users')
      .select('role')
      .eq('email', session.user.email)
      .single();

    if (currentUser?.role !== 'admin') {
      return NextResponse.json({ error: 'Apenas admins podem criar convites' }, { status: 403 });
    }

    // Gerar codigo unico
    const code = crypto.randomUUID().split('-').slice(0, 2).join('');
    
    // Expira em 7 dias
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const { data: invite, error } = await supabase
      .from('invites')
      .insert({
        code,
        role,
        created_by: session.user.email,
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ invite });
  } catch (error) {
    console.error('Erro ao criar convite:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// DELETE - Remover convite (apenas admin)
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const inviteId = searchParams.get('id');

    if (!inviteId) {
      return NextResponse.json({ error: 'ID do convite nao fornecido' }, { status: 400 });
    }

    const supabase = await createAdminClient();

    // Verificar se o usuario atual e admin
    const { data: currentUser } = await supabase
      .from('app_users')
      .select('role')
      .eq('email', session.user.email)
      .single();

    if (currentUser?.role !== 'admin') {
      return NextResponse.json({ error: 'Apenas admins podem remover convites' }, { status: 403 });
    }

    const { error } = await supabase
      .from('invites')
      .delete()
      .eq('id', inviteId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao remover convite:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
