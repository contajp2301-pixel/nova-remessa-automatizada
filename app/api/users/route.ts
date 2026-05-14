import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { auth } from '@/lib/auth';

// GET - Listar todos os usuarios (apenas admin)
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
      return NextResponse.json({ error: 'Apenas admins podem listar usuarios' }, { status: 403 });
    }

    const { data: users, error } = await supabase
      .from('app_users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Erro ao buscar usuarios:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// POST - Criar ou atualizar usuario
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const body = await req.json();
    const { email, name, image, inviteCode } = body;

    const supabase = await createAdminClient();

    // Verificar se usuario ja existe
    const { data: existingUser } = await supabase
      .from('app_users')
      .select('*')
      .eq('email', email)
      .single();

    if (existingUser) {
      return NextResponse.json({ user: existingUser });
    }

    // Verificar se e o primeiro usuario (sera admin automaticamente)
    const { count } = await supabase
      .from('app_users')
      .select('*', { count: 'exact', head: true });

    const isFirstUser = count === 0;

    // Verificar se tem convite valido
    let role: 'admin' | 'operador' = isFirstUser ? 'admin' : 'operador';
    let status: 'pending' | 'approved' | 'rejected' = isFirstUser ? 'approved' : 'pending';

    if (inviteCode && !isFirstUser) {
      const { data: invite } = await supabase
        .from('invites')
        .select('*')
        .eq('code', inviteCode)
        .eq('used', false)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (invite) {
        role = invite.role;
        status = 'approved';

        // Marcar convite como usado
        await supabase
          .from('invites')
          .update({ used: true, used_by: email })
          .eq('id', invite.id);
      }
    }

    // Criar novo usuario
    const { data: newUser, error } = await supabase
      .from('app_users')
      .insert({
        email,
        name: name || null,
        image: image || null,
        role,
        status,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ user: newUser, isNew: true });
  } catch (error) {
    console.error('Erro ao criar usuario:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// PATCH - Atualizar status ou role do usuario (apenas admin)
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const body = await req.json();
    const { email, status, role } = body;

    const supabase = await createAdminClient();

    // Verificar se o usuario atual e admin
    const { data: currentUser } = await supabase
      .from('app_users')
      .select('role')
      .eq('email', session.user.email)
      .single();

    if (currentUser?.role !== 'admin') {
      return NextResponse.json({ error: 'Apenas admins podem atualizar usuarios' }, { status: 403 });
    }

    const updates: Record<string, string> = { updated_at: new Date().toISOString() };
    if (status) updates.status = status;
    if (role) updates.role = role;

    const { data: updatedUser, error } = await supabase
      .from('app_users')
      .update(updates)
      .eq('email', email)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Erro ao atualizar usuario:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
