import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { auth } from '@/lib/auth';

// GET - Buscar dados do usuario atual
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const supabase = await createAdminClient();

    const { data: user, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('email', session.user.email)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return NextResponse.json({ user: user || null });
  } catch (error) {
    console.error('Erro ao buscar usuario:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
