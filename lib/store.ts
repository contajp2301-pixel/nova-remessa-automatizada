'use client';

import { create } from 'zustand';
import { AppState, Notification, Remessa, Meta, TelaAberta, casas, casaColors, User, RemessaAtiva } from './types';

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function formatTime() {
  return new Date().toLocaleTimeString('pt-BR');
}

const initialMetas: Meta[] = [
  { 
    id: '1', titulo: '120 DEP VOY', casa: 'VOY', status: 'Fechada', 
    contas: 120, metaChavesPix: 120, remessas: 23, 
    dep: 5660, saq: 5492, bau: 1120, lucro: 902, progress: 100,
    mediaPorConta: 7.52, mediaPorRemessa: 39.22, mediaTotal: 7.52
  },
  { 
    id: '2', titulo: '120 DEP WE', casa: 'WE', status: 'Fechada', 
    contas: 120, metaChavesPix: 120, remessas: 7, 
    dep: 2450, saq: 2559, bau: 340, lucro: 449, progress: 100,
    mediaPorConta: 3.74, mediaPorRemessa: 64.14, mediaTotal: 3.74
  },
  { 
    id: '3', titulo: '120 DEP W1', casa: 'W1', status: 'Fechada', 
    contas: 120, metaChavesPix: 120, remessas: 16, 
    dep: 6000, saq: 6631, bau: 890, lucro: 1521, progress: 100,
    mediaPorConta: 12.68, mediaPorRemessa: 95.06, mediaTotal: 12.68
  },
  { 
    id: '4', titulo: '100 DEP VOY', casa: 'VOY', status: 'Ativa', 
    contas: 100, metaChavesPix: 100, remessas: 7, 
    dep: 1750, saq: 1985, bau: 420, lucro: 655, progress: 73,
    mediaPorConta: 6.55, mediaPorRemessa: 93.57, mediaTotal: 6.55
  },
];

const initialTelas: TelaAberta[] = [
  { nome: 'VOY', count: 3, status: 'Alta' },
  { nome: 'WE', count: 1, status: 'Normal' },
  { nome: 'W1', count: 2, status: 'Alta' },
  { nome: 'BASSIN', count: 1, status: 'Normal' },
];

interface ToastNotification {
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
}

interface StoreActions {
  // User management
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchRole: () => void; // Toggle between admin/operador for demo
  
  // Notifications
  addNotification: (type: Notification['type'], casa: string, conta: string, valor: number, desc: string, extra?: Partial<Notification>) => void;
  addAdminNotification: (type: Notification['type'], casa: string, conta: string, valor: number, desc: string, extra?: Partial<Notification>) => void;
  addPersonalRemessa: (userId: string, type: Notification['type'], casa: string, conta: string, valor: number, desc: string, extra?: Partial<Notification>) => void;
  getFilteredNotifications: () => Notification[];
  
  addRemessa: (casa: string, dep: number, saq: number, bau: number) => void;
  encerrarRemessa: (casa: string, dep: number, saq: number, bau: number, contas: number) => void;
  clearNotifications: () => void;
  updateTelas: () => void;
  autoEvent: () => void;
  incrementDepositantes: () => void;
  addMeta: (meta: Omit<Meta, 'id' | 'remessas' | 'dep' | 'saq' | 'bau' | 'lucro' | 'progress' | 'mediaPorConta' | 'mediaPorRemessa' | 'mediaTotal'>) => void;
  updateMeta: (id: string, dep: number, saq: number, bau: number) => void;
  closeMeta: (id: string) => void;
  toasts: ToastNotification[];
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  removeToast: (id: string) => void;
  
  // Remessa Ativa
  remessaAtiva: RemessaAtiva | null;
  showRemessaModal: boolean;
  setShowRemessaModal: (show: boolean) => void;
  createRemessaFromMeta: (metaConfig: { plataforma: string; rede: string; titulo: string; qtdContas: number }) => void;
  updateRemessaAtiva: (data: Partial<RemessaAtiva>) => void;
  encerrarRemessaAtiva: () => void;
  cancelRemessaAtiva: () => void;
}

export const useStore = create<AppState & StoreActions>((set, get) => ({
  // Current user - default to admin for demo
  currentUser: {
    id: 'user-1',
    nome: 'Henrique de vasconcelos lopes',
    email: 'henryyts426@gmail.com',
    role: 'admin',
  },
  
  setCurrentUser: (user) => set({ currentUser: user }),
  
  switchRole: () => {
    const current = get().currentUser;
    set({
      currentUser: {
        ...current,
        role: current.role === 'admin' ? 'operador' : 'admin',
      }
    });
  },
  
  totalDep: 15660,
  totalSaq: 15492,
  totalBau: 3120,
  totalLucro: 2073,
  totalPrej: 391,
  remessaCount: 53,
  depositantes: 460,
  telasAbertas: 7,
  notifCount: 0,
  notifications: [],
  remessas: [],
  metas: initialMetas,
  telas: initialTelas,
  casaDoDia: 'VOY',
  toasts: [],
  remessaAtiva: null,
  showRemessaModal: false,

  addToast: (toast) => {
    const id = generateId();
    set(state => ({
      toasts: [...state.toasts, { ...toast, id }]
    }));
    // Auto remove after 6 seconds
    setTimeout(() => {
      get().removeToast(id);
    }, 6000);
  },

  removeToast: (id) => {
    set(state => ({
      toasts: state.toasts.filter(t => t.id !== id)
    }));
  },

  setShowRemessaModal: (show) => set({ showRemessaModal: show }),

  createRemessaFromMeta: (metaConfig) => {
    const state = get();
    const novaRemessa: RemessaAtiva = {
      id: generateId(),
      metaId: generateId(),
      titulo: metaConfig.titulo,
      casa: metaConfig.rede,
      rede: metaConfig.rede,
      plataforma: metaConfig.plataforma,
      contas: metaConfig.qtdContas,
      qtdContasPorRemessa: 5,
      remessaNum: 1,
      deposito: 0,
      saque: 0,
      bau: 0,
      status: 'Normal',
      notas: '',
      createdAt: new Date().toISOString(),
    };

    // Adiciona a meta ao sistema
    get().addMeta({
      titulo: metaConfig.titulo,
      casa: metaConfig.rede,
      contas: metaConfig.qtdContas,
      metaChavesPix: metaConfig.qtdContas,
    });

    set({ 
      remessaAtiva: novaRemessa,
      showRemessaModal: true 
    });

    get().addToast({
      type: 'info',
      title: 'Meta criada com sucesso',
      message: `${metaConfig.titulo} - Remessa #1 iniciada`,
    });
  },

  updateRemessaAtiva: (data) => {
    set(state => ({
      remessaAtiva: state.remessaAtiva ? { ...state.remessaAtiva, ...data } : null
    }));
  },

  encerrarRemessaAtiva: () => {
    const state = get();
    const remessa = state.remessaAtiva;
    
    if (!remessa) return;

    const dep = remessa.deposito;
    const saq = remessa.saque;
    const bau = remessa.bau;
    const lucro = saq + bau - dep;

    // Registra no sistema global
    get().encerrarRemessa(remessa.casa, dep, saq, bau, remessa.qtdContasPorRemessa);

    // Cria nova remessa com as mesmas informacoes
    const novaRemessa: RemessaAtiva = {
      ...remessa,
      id: generateId(),
      remessaNum: remessa.remessaNum + 1,
      deposito: 0,
      saque: 0,
      bau: 0,
      status: 'Normal',
      notas: '',
      createdAt: new Date().toISOString(),
    };

    set({ remessaAtiva: novaRemessa });

    get().addToast({
      type: lucro >= 0 ? 'sucesso' : 'alerta',
      title: `Remessa #${remessa.remessaNum} encerrada`,
      message: `${lucro >= 0 ? 'Lucro' : 'Prejuizo'}: R$ ${Math.abs(lucro).toFixed(2)} | Nova remessa #${novaRemessa.remessaNum} iniciada`,
      valor: lucro,
    });
  },

  cancelRemessaAtiva: () => {
    set({ 
      remessaAtiva: null,
      showRemessaModal: false 
    });
  },

  // Get filtered notifications based on current user role
  getFilteredNotifications: () => {
    const state = get();
    const user = state.currentUser;
    
    if (user.role === 'admin') {
      // Admin sees all notifications
      return state.notifications;
    } else {
      // Operador only sees:
      // - Their own personal remessas (userId matches)
      // - Notifications that are NOT adminOnly
      return state.notifications.filter(n => {
        // Personal remessas for this user
        if (n.userId === user.id) return true;
        // Non-admin-only notifications (like metas, etc)
        if (!n.adminOnly && n.type === 'meta') return true;
        // Hide movements (dep, saq, bau) from operadores
        return false;
      });
    }
  },

  // Admin-only notification (for movements - dep, saq, bau)
  addAdminNotification: (type, casa, conta, valor, desc, extra) => {
    const state = get();
    const notification: Notification = {
      id: generateId(),
      type,
      casa,
      conta,
      valor,
      desc,
      time: formatTime(),
      remessa: state.remessaCount,
      adminOnly: true, // Only admins can see
      ...extra,
    };

    set({
      notifications: [notification, ...state.notifications].slice(0, 50),
      notifCount: state.notifCount + 1,
    });
  },

  // Personal remessa notification (for the operador who made it)
  addPersonalRemessa: (userId, type, casa, conta, valor, desc, extra) => {
    const state = get();
    const notification: Notification = {
      id: generateId(),
      type,
      casa,
      conta,
      valor,
      desc,
      time: formatTime(),
      remessa: state.remessaCount,
      userId, // Personal to this user
      ...extra,
    };

    set({
      notifications: [notification, ...state.notifications].slice(0, 50),
      notifCount: state.notifCount + 1,
    });
  },

  addNotification: (type, casa, conta, valor, desc, extra) => {
    const state = get();
    const notification: Notification = {
      id: generateId(),
      type,
      casa,
      conta,
      valor,
      desc,
      time: formatTime(),
      remessa: state.remessaCount,
      ...extra,
    };

    set({
      notifications: [notification, ...state.notifications].slice(0, 50),
      notifCount: state.notifCount + 1,
    });
  },

  addRemessa: (casa, dep, saq, bau) => {
    const state = get();
    const lucro = bau + saq - dep;
    const newRemessaCount = state.remessaCount + 1;

    const remessa: Remessa = {
      num: newRemessaCount,
      casa,
      dep,
      saq,
      bau,
      lucro,
      time: formatTime(),
    };

    set({
      remessas: [remessa, ...state.remessas].slice(0, 20),
      remessaCount: newRemessaCount,
      totalDep: state.totalDep + dep,
      totalSaq: state.totalSaq + saq,
      totalBau: state.totalBau + bau,
      totalLucro: lucro > 0 ? state.totalLucro + lucro : state.totalLucro,
      totalPrej: lucro < 0 ? state.totalPrej + Math.abs(lucro) : state.totalPrej,
    });
  },

  encerrarRemessa: (casa, dep, saq, bau, contas) => {
    const state = get();
    const lucro = bau + saq - dep;
    const mediaPorConta = contas > 0 ? lucro / contas : 0;
    const newRemessaCount = state.remessaCount + 1;

    // Add the remessa
    const remessa: Remessa = {
      num: newRemessaCount,
      casa,
      dep,
      saq,
      bau,
      lucro,
      time: formatTime(),
    };

    set({
      remessas: [remessa, ...state.remessas].slice(0, 20),
      remessaCount: newRemessaCount,
      totalDep: state.totalDep + dep,
      totalSaq: state.totalSaq + saq,
      totalBau: state.totalBau + bau,
      totalLucro: lucro > 0 ? state.totalLucro + lucro : state.totalLucro,
      totalPrej: lucro < 0 ? state.totalPrej + Math.abs(lucro) : state.totalPrej,
    });

    const state2 = get();
    const currentUserId = state2.currentUser.id;
    
    // 1. Personal notification for the operador (visible only to them)
    get().addPersonalRemessa(
      currentUserId,
      lucro <= -50 ? 'alerta' : lucro >= 50 ? 'sucesso' : 'remessa',
      casa,
      `Remessa #${newRemessaCount}`,
      lucro,
      `Dep: R$${dep} | Saq: R$${saq} | Bau: R$${bau} | ${lucro >= 0 ? 'Lucro' : 'Prejuizo'}: R$${Math.abs(lucro).toFixed(2)}`,
      { mediaPorConta }
    );
    
    // 2. Admin notification (visible only to admins)
    get().addAdminNotification(
      lucro <= -50 ? 'alerta' : lucro >= 50 ? 'sucesso' : 'remessa',
      casa,
      `Remessa #${newRemessaCount}`,
      lucro,
      `Operador encerrou remessa - Dep: R$${dep} | Saq: R$${saq} | Bau: R$${bau}`,
      { mediaPorConta }
    );

    // 3. Toast notification based on profit/loss (appears in bottom right)
    if (lucro <= -50) {
      get().addToast({
        type: 'alerta',
        title: 'Atencao! Prejuizo detectado',
        message: `Remessa #${newRemessaCount} em ${casa} fechou com R$${Math.abs(lucro).toFixed(2)} de prejuizo`,
        valor: lucro,
        mediaPorConta,
        casa,
        remessaNum: newRemessaCount,
      });
    } else if (lucro >= 50) {
      get().addToast({
        type: 'sucesso',
        title: 'Parabens! Excelente resultado',
        message: `Remessa #${newRemessaCount} em ${casa} fechou com R$${lucro.toFixed(2)} de lucro`,
        valor: lucro,
        mediaPorConta,
        casa,
        remessaNum: newRemessaCount,
      });
    } else {
      get().addToast({
        type: 'info',
        title: 'Remessa encerrada',
        message: `Remessa #${newRemessaCount} em ${casa} - R$${lucro >= 0 ? '+' : ''}${lucro.toFixed(2)}`,
        valor: lucro,
        mediaPorConta,
        casa,
        remessaNum: newRemessaCount,
      });
    }
  },

  clearNotifications: () => {
    set({ notifications: [], notifCount: 0 });
  },

  updateTelas: () => {
    const state = get();
    const casaTela = casas[Math.floor(Math.random() * 4)];
    const delta = Math.random() > 0.5 ? 1 : -1;

    const updatedTelas = state.telas.map(tela => {
      if (tela.nome === casaTela) {
        const newCount = Math.max(0, tela.count + delta);
        return { ...tela, count: newCount, status: newCount >= 2 ? 'Alta' : 'Normal' as 'Alta' | 'Normal' };
      }
      return tela;
    });

    const total = updatedTelas.reduce((s, t) => s + t.count, 0);

    set({
      telas: updatedTelas,
      telasAbertas: total,
    });
  },

  incrementDepositantes: () => {
    set(state => ({ depositantes: state.depositantes + 1 }));
  },

  addMeta: (metaData) => {
    const newMeta: Meta = {
      id: generateId(),
      titulo: metaData.titulo,
      casa: metaData.casa,
      status: 'Ativa',
      contas: metaData.contas,
      metaChavesPix: metaData.metaChavesPix,
      remessas: 0,
      dep: 0,
      saq: 0,
      bau: 0,
      lucro: 0,
      progress: 0,
      mediaPorConta: 0,
      mediaPorRemessa: 0,
      mediaTotal: 0,
    };

    set(state => ({
      metas: [newMeta, ...state.metas],
    }));

    get().addNotification('meta', metaData.casa, newMeta.titulo, metaData.contas,
      `Nova meta criada: ${metaData.contas} contas em ${metaData.casa}`
    );

    get().addToast({
      type: 'info',
      title: 'Nova meta criada',
      message: `${metaData.titulo} - ${metaData.contas} contas em ${metaData.casa}`,
    });
  },

  updateMeta: (id, dep, saq, bau) => {
    set(state => {
      const metas = state.metas.map(meta => {
        if (meta.id === id) {
          const newDep = meta.dep + dep;
          const newSaq = meta.saq + saq;
          const newBau = meta.bau + bau;
          const newRemessas = meta.remessas + 1;
          const newLucro = newBau + newSaq - newDep;
          const newProgress = Math.min(100, (newRemessas / Math.max(1, Math.ceil(meta.contas / 10))) * 100);
          const mediaPorConta = meta.contas > 0 ? newLucro / meta.contas : 0;
          const mediaPorRemessa = newRemessas > 0 ? newLucro / newRemessas : 0;
          
          return {
            ...meta,
            dep: newDep,
            saq: newSaq,
            bau: newBau,
            remessas: newRemessas,
            lucro: newLucro,
            progress: newProgress,
            mediaPorConta,
            mediaPorRemessa,
            mediaTotal: mediaPorConta,
          };
        }
        return meta;
      });
      return { metas };
    });
  },

  closeMeta: (id) => {
    const state = get();
    const meta = state.metas.find(m => m.id === id);
    
    if (meta) {
      set(state => ({
        metas: state.metas.map(m => 
          m.id === id ? { ...m, status: 'Fechada' as const, progress: 100 } : m
        ),
      }));

      // Notification with final stats
      get().addNotification('fim-operacao', meta.casa, meta.titulo, meta.lucro,
        `Operacao encerrada! Media total: R$${meta.mediaPorConta.toFixed(2)}/conta | R$${meta.mediaPorRemessa.toFixed(2)}/remessa`,
        { mediaPorConta: meta.mediaPorConta, mediaPorRemessa: meta.mediaPorRemessa }
      );

      get().addToast({
        type: 'fim',
        title: 'Operacao encerrada',
        message: `${meta.titulo} finalizada com ${meta.remessas} remessas`,
        valor: meta.lucro,
        mediaPorConta: meta.mediaPorConta,
        mediaPorRemessa: meta.mediaPorRemessa,
        mediaTotal: meta.mediaTotal,
      });
    }
  },

  autoEvent: () => {
    const state = get();
    const roll = Math.random();
    const casa = casas[Math.floor(Math.random() * casas.length)];

    if (roll < 0.35) {
      // DEPOSITO - Admin only notification
      const val = Math.floor(Math.random() * 150 + 30);
      const contaNum = Math.floor(Math.random() * 200 + 1);
      
      set({
        totalDep: state.totalDep + val,
        depositantes: Math.random() > 0.7 ? state.depositantes + 1 : state.depositantes,
      });
      
      // Admin-only notification for deposits
      get().addAdminNotification('dep', casa, `Conta #${String(contaNum).padStart(3, '0')}`, val, 'Deposito recebido na plataforma');
      
      // Update active meta for this casa
      const activeMeta = state.metas.find(m => m.casa === casa && m.status === 'Ativa');
      if (activeMeta) {
        get().updateMeta(activeMeta.id, val, 0, 0);
      }
    } else if (roll < 0.60) {
      // SAQUE - Admin only notification
      const val = Math.floor(Math.random() * 120 + 20);
      const contaNum = Math.floor(Math.random() * 200 + 1);
      
      set({
        totalSaq: state.totalSaq + val,
        totalLucro: state.totalLucro + Math.floor(val * 0.05),
      });
      
      // Admin-only notification for withdrawals
      get().addAdminNotification('saq', casa, `Conta #${String(contaNum).padStart(3, '0')}`, val, 'Saque efetuado com sucesso');
      
      const activeMeta = state.metas.find(m => m.casa === casa && m.status === 'Ativa');
      if (activeMeta) {
        get().updateMeta(activeMeta.id, 0, val, 0);
      }
    } else if (roll < 0.75) {
      // BAU - Admin only notification
      const val = Math.floor(Math.random() * 80 + 10);
      
      set({
        totalBau: state.totalBau + val,
        totalLucro: state.totalLucro + val,
      });
      
      // Admin-only notification for chest/bau
      get().addAdminNotification('bau', casa, `Conta #${String(Math.floor(Math.random() * 200 + 1)).padStart(3, '0')}`, val, 'Bau conquistado pelo usuario');
      
      const activeMeta = state.metas.find(m => m.casa === casa && m.status === 'Ativa');
      if (activeMeta) {
        get().updateMeta(activeMeta.id, 0, 0, val);
      }
    } else if (roll < 0.90) {
      // REMESSA COM ENCERRAMENTO
      const dep = Math.floor(Math.random() * 300 + 80);
      const bau = Math.floor(Math.random() * 80 + 10);
      const saq = Math.floor(dep * (0.72 + Math.random() * 0.45)); // Wider variance for more varied results
      const contas = Math.floor(Math.random() * 15 + 5);
      
      get().encerrarRemessa(casa, dep, saq, bau, contas);
    } else {
      // TELAS UPDATE
      get().updateTelas();
    }
  },
}));
