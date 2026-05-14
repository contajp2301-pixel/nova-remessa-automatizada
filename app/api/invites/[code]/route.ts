import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

// GET - Verificar se convite e valido (publico)
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    
    const supabase = await createAdminClient();

    const { data: invite, error } = await supabase
      .from('invites')
      .select('*')
      .eq('code', code)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (error || !invite) {
      return NextResponse.json({ valid: false, error: 'Convite invalido ou expirado' }, { status: 404 });
    }

    return NextResponse.json({ 
      valid: true, 
      invite: {
        code: invite.code,
        role: invite.role,
        expires_at: invite.expires_at
      }
    });
  } catch (error) {
    console.error('Erro ao validar convite:', error);
    return NextResponse.json({ valid: false, error: 'Erro interno' }, { status: 500 });
  }
}
