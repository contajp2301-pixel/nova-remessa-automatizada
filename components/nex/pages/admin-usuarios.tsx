'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Check, 
  X, 
  Copy, 
  Plus, 
  UserCheck, 
  UserX,
  Clock,
  Link as LinkIcon,
  Trash2,
  RefreshCw
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AppUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: 'admin' | 'operador';
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface Invite {
  id: string;
  code: string;
  role: 'admin' | 'operador';
  created_by: string;
  used: boolean;
  used_by: string | null;
  expires_at: string;
  created_at: string;
}

export function AdminUsuarios() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateInviteOpen, setIsCreateInviteOpen] = useState(false);
  const [newInviteRole, setNewInviteRole] = useState<'operador' | 'admin'>('operador');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [usersRes, invitesRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/invites'),
      ]);
      
      const usersData = await usersRes.json();
      const invitesData = await invitesRes.json();
      
      if (usersData.users) setUsers(usersData.users);
      if (invitesData.invites) setInvites(invitesData.invites);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateUserStatus = async (email: string, status: 'approved' | 'rejected') => {
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, status }),
      });
      
      if (res.ok) {
        setUsers(prev => prev.map(u => 
          u.email === email ? { ...u, status } : u
        ));
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const updateUserRole = async (email: string, role: 'admin' | 'operador') => {
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });
      
      if (res.ok) {
        setUsers(prev => prev.map(u => 
          u.email === email ? { ...u, role } : u
        ));
      }
    } catch (error) {
      console.error('Erro ao atualizar cargo:', error);
    }
  };

  const handleCreateInvite = async () => {
    try {
      const res = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newInviteRole }),
      });
      
      const data = await res.json();
      if (data.invite) {
        setInvites(prev => [data.invite, ...prev]);
      }
      setIsCreateInviteOpen(false);
    } catch (error) {
      console.error('Erro ao criar convite:', error);
    }
  };

  const deleteInvite = async (inviteId: string) => {
    try {
      const res = await fetch(`/api/invites?id=${inviteId}`, {
        method: 'DELETE',
      });
      
      if (res.ok) {
        setInvites(prev => prev.filter(i => i.id !== inviteId));
      }
    } catch (error) {
      console.error('Erro ao remover convite:', error);
    }
  };

  const copyInviteLink = (code: string) => {
    const link = `${window.location.origin}/invite/${code}`;
    navigator.clipboard.writeText(link);
    setCopiedId(code);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Aprovado</Badge>;
      case 'pending':
        return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">Pendente</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Rejeitado</Badge>;
      default:
        return null;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">Admin</Badge>;
      case 'operador':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Operador</Badge>;
      default:
        return null;
    }
  };

  const pendingUsers = users.filter(u => u.status === 'pending');
  const approvedUsers = users.filter(u => u.status === 'approved');
  const rejectedUsers = users.filter(u => u.status === 'rejected');
  const activeInvites = invites.filter(i => !i.used && new Date(i.expires_at) > new Date());

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#14b8a6]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Gerenciar Usuarios</h1>
          <p className="text-[#8b949e] text-sm mt-1">Aprove cadastros e crie links de convite</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={fetchData}
            size="sm"
            variant="outline"
            className="border-[#1e2736] bg-transparent text-[#8b949e] hover:bg-[#1e2736] hover:text-white"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Button
            onClick={() => setIsCreateInviteOpen(true)}
            size="sm"
            className="bg-[#14b8a6] hover:bg-[#0d9488] text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Criar Convite
          </Button>
        </div>
      </div>

      {/* Pending Users */}
      {pendingUsers.length > 0 && (
        <div className="bg-[#151b23] border border-[#1e2736] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-medium text-white">Aguardando Aprovacao ({pendingUsers.length})</h2>
          </div>
          <div className="space-y-3">
            {pendingUsers.map((user) => (
              <div 
                key={user.id}
                className="flex items-center justify-between p-4 bg-[#0d1117] border border-[#1e2736] rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {user.image ? (
                    <img src={user.image} alt="" className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#1e2736] flex items-center justify-center text-white font-medium">
                      {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-white font-medium">{user.name || 'Sem nome'}</p>
                    <p className="text-[#8b949e] text-sm">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getRoleBadge(user.role)}
                  <Select
                    value={user.role}
                    onValueChange={(value: 'admin' | 'operador') => updateUserRole(user.email, value)}
                  >
                    <SelectTrigger className="w-32 h-8 bg-[#1e2736] border-[#2d3748] text-white text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1e2736] border-[#2d3748]">
                      <SelectItem value="operador" className="text-white">Operador</SelectItem>
                      <SelectItem value="admin" className="text-white">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => updateUserStatus(user.email, 'approved')}
                      size="sm"
                      className="bg-green-500/20 hover:bg-green-500/30 text-green-400"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Aprovar
                    </Button>
                    <Button
                      onClick={() => updateUserStatus(user.email, 'rejected')}
                      size="sm"
                      variant="outline"
                      className="border-red-500/30 bg-transparent text-red-400 hover:bg-red-500/20"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Rejeitar
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Invites */}
      <div className="bg-[#151b23] border border-[#1e2736] rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <LinkIcon className="w-5 h-5 text-[#14b8a6]" />
          <h2 className="text-lg font-medium text-white">Convites Ativos ({activeInvites.length})</h2>
        </div>
        {activeInvites.length === 0 ? (
          <p className="text-[#8b949e] text-sm py-4 text-center">Nenhum convite ativo</p>
        ) : (
          <div className="space-y-3">
            {activeInvites.map((invite) => (
              <div 
                key={invite.id}
                className="flex items-center justify-between p-4 bg-[#0d1117] border border-[#1e2736] rounded-lg"
              >
                <div className="flex items-center gap-4">
                  <code className="px-3 py-1.5 bg-[#1e2736] rounded text-[#14b8a6] font-mono text-sm">
                    {invite.code}
                  </code>
                  {getRoleBadge(invite.role)}
                  <span className="text-[#8b949e] text-sm">
                    Expira em {new Date(invite.expires_at).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => copyInviteLink(invite.code)}
                    size="sm"
                    variant="outline"
                    className="border-[#1e2736] bg-transparent text-[#8b949e] hover:bg-[#1e2736] hover:text-white"
                  >
                    {copiedId === invite.code ? (
                      <Check className="w-4 h-4 mr-1 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 mr-1" />
                    )}
                    {copiedId === invite.code ? 'Copiado!' : 'Copiar Link'}
                  </Button>
                  <Button
                    onClick={() => deleteInvite(invite.id)}
                    size="sm"
                    variant="outline"
                    className="border-red-500/30 bg-transparent text-red-400 hover:bg-red-500/20 px-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approved Users */}
      <div className="bg-[#151b23] border border-[#1e2736] rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <UserCheck className="w-5 h-5 text-green-400" />
          <h2 className="text-lg font-medium text-white">Usuarios Aprovados ({approvedUsers.length})</h2>
        </div>
        {approvedUsers.length === 0 ? (
          <p className="text-[#8b949e] text-sm py-4 text-center">Nenhum usuario aprovado</p>
        ) : (
          <div className="space-y-3">
            {approvedUsers.map((user) => (
              <div 
                key={user.id}
                className="flex items-center justify-between p-4 bg-[#0d1117] border border-[#1e2736] rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {user.image ? (
                    <img src={user.image} alt="" className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#1e2736] flex items-center justify-center text-white font-medium">
                      {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-white font-medium">{user.name || 'Sem nome'}</p>
                    <p className="text-[#8b949e] text-sm">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getRoleBadge(user.role)}
                  <Select
                    value={user.role}
                    onValueChange={(value: 'admin' | 'operador') => updateUserRole(user.email, value)}
                  >
                    <SelectTrigger className="w-32 h-8 bg-[#1e2736] border-[#2d3748] text-white text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1e2736] border-[#2d3748]">
                      <SelectItem value="operador" className="text-white">Operador</SelectItem>
                      <SelectItem value="admin" className="text-white">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rejected Users */}
      {rejectedUsers.length > 0 && (
        <div className="bg-[#151b23] border border-[#1e2736] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserX className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-medium text-white">Usuarios Rejeitados ({rejectedUsers.length})</h2>
          </div>
          <div className="space-y-3">
            {rejectedUsers.map((user) => (
              <div 
                key={user.id}
                className="flex items-center justify-between p-4 bg-[#0d1117] border border-[#1e2736] rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {user.image ? (
                    <img src={user.image} alt="" className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#1e2736] flex items-center justify-center text-white font-medium">
                      {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-white font-medium">{user.name || 'Sem nome'}</p>
                    <p className="text-[#8b949e] text-sm">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getRoleBadge(user.role)}
                  <Select
                    value={user.role}
                    onValueChange={(value: 'admin' | 'operador') => updateUserRole(user.email, value)}
                  >
                    <SelectTrigger className="w-32 h-8 bg-[#1e2736] border-[#2d3748] text-white text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1e2736] border-[#2d3748]">
                      <SelectItem value="operador" className="text-white">Operador</SelectItem>
                      <SelectItem value="admin" className="text-white">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={() => updateUserStatus(user.email, 'approved')}
                    size="sm"
                    className="bg-green-500/20 hover:bg-green-500/30 text-green-400"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Reativar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Invite Dialog */}
      <Dialog open={isCreateInviteOpen} onOpenChange={setIsCreateInviteOpen}>
        <DialogContent className="bg-[#151b23] border-[#1e2736] text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Criar Link de Convite</DialogTitle>
            <DialogDescription className="text-[#8b949e]">
              Gere um link de convite para novos usuarios. O link sera valido por 7 dias.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div>
              <label className="text-sm text-[#8b949e] mb-2 block">Nivel de Acesso</label>
              <Select
                value={newInviteRole}
                onValueChange={(value: 'admin' | 'operador') => setNewInviteRole(value)}
              >
                <SelectTrigger className="w-full bg-[#0d1117] border-[#1e2736] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1e2736] border-[#2d3748]">
                  <SelectItem value="operador" className="text-white">Operador</SelectItem>
                  <SelectItem value="admin" className="text-white">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button
                onClick={() => setIsCreateInviteOpen(false)}
                variant="outline"
                className="border-[#1e2736] bg-transparent text-[#8b949e] hover:bg-[#1e2736] hover:text-white"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreateInvite}
                className="bg-[#14b8a6] hover:bg-[#0d9488] text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Convite
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
