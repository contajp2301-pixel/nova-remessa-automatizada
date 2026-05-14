export type UserRole = 'admin' | 'operador';

export interface User {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type NotificationType = 'dep' | 'saq' | 'bau' | 'remessa' | 'meta' | 'alerta' | 'sucesso' | 'fim-operacao';

export interface Notification {
  id: string;
  type: NotificationType;
  casa: string;
  conta: string;
  valor: number;
  desc: string;
  time: string;
  remessa: number;
  mediaPorConta?: number;
  mediaPorRemessa?: number;
  userId?: string; // Owner of this notification (for personal remessas)
  adminOnly?: boolean; // Only visible to admins (for movements)
}

export interface RemessaEncerrada {
  id: string;
  casa: string;
  remessaNum: number;
  dep: number;
  saq: number;
  bau: number;
  lucro: number;
  contas: number;
  mediaPorConta: number;
  time: string;
}

export interface RemessaAtiva {
  id: string;
  metaId: string;
  titulo: string;
  casa: string;
  rede: string;
  plataforma: string;
  contas: number;
  qtdContasPorRemessa: number;
  remessaNum: number;
  deposito: number;
  saque: number;
  bau: number;
  status: 'Normal' | 'Pendente' | 'Bloqueada' | 'Analise';
  notas: string;
  createdAt: string;
}

export interface Remessa {
  num: number;
  casa: string;
  dep: number;
  saq: number;
  bau: number;
  lucro: number;
  time: string;
}

export interface Meta {
  id: string;
  titulo: string;
  casa: string;
  status: 'Ativa' | 'Fechada';
  contas: number;
  metaChavesPix: number;
  remessas: number;
  dep: number;
  saq: number;
  bau: number;
  lucro: number;
  progress: number;
  mediaPorConta: number;
  mediaPorRemessa: number;
  mediaTotal: number;
}

export interface Operador {
  nome: string;
  deps: number;
  lucro: number;
  cor: string;
}

export interface Slot {
  nome: string;
  provider: string;
  perf: string;
  cor: string;
}

export interface TelaAberta {
  nome: string;
  count: number;
  status: 'Alta' | 'Normal';
}

export interface AppState {
  totalDep: number;
  totalSaq: number;
  totalBau: number;
  totalLucro: number;
  totalPrej: number;
  remessaCount: number;
  depositantes: number;
  telasAbertas: number;
  notifCount: number;
  notifications: Notification[];
  remessas: Remessa[];
  metas: Meta[];
  telas: TelaAberta[];
  casaDoDia: string;
}

export const casaColors: Record<string, string> = {
  'VOY': '#e53e3e',
  'WE': '#4299e1',
  'W1': '#9f7aea',
  'BASSIN': '#f6ad55',
  'IGNIS': '#fc8181',
  'KNOCK': '#68d391',
  'BET7K': '#63b3ed'
};

export const casas = ['VOY', 'WE', 'W1', 'BASSIN', 'IGNIS', 'KNOCK', 'BET7K'];

export const notifTypeConfig = {
  dep: { icon: '💰', label: 'Depósito', bgClass: 'bg-[#63b3ed]/10', textClass: 'text-[#63b3ed]' },
  saq: { icon: '📤', label: 'Saque', bgClass: 'bg-[#38d9a9]/10', textClass: 'text-[#38d9a9]' },
  bau: { icon: '🏺', label: 'Baú', bgClass: 'bg-[#f6ad55]/10', textClass: 'text-[#f6ad55]' },
  remessa: { icon: '⚡', label: 'Remessa', bgClass: 'bg-[#b794f4]/10', textClass: 'text-[#b794f4]' },
  meta: { icon: '🎯', label: 'Meta', bgClass: 'bg-[#e53e3e]/10', textClass: 'text-[#e53e3e]' },
  alerta: { icon: '⚠️', label: 'Atenção', bgClass: 'bg-[#e53e3e]/10', textClass: 'text-[#e53e3e]' },
  sucesso: { icon: '🎉', label: 'Parabéns', bgClass: 'bg-[#38d9a9]/10', textClass: 'text-[#38d9a9]' },
  'fim-operacao': { icon: '📊', label: 'Fim', bgClass: 'bg-[#b794f4]/10', textClass: 'text-[#b794f4]' },
};
