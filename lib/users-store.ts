import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AppUser {
  id: string;
  email: string;
  name: string;
  image: string;
  role: 'admin' | 'operador';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  inviteCode?: string;
}

export interface Invite {
  code: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  role: 'admin' | 'operador';
  used: boolean;
  usedBy?: string;
}

interface UsersStore {
  users: AppUser[];
  invites: Invite[];
  
  // User management
  addUser: (user: Omit<AppUser, 'id' | 'createdAt'>) => AppUser;
  getUser: (email: string) => AppUser | undefined;
  updateUserStatus: (email: string, status: 'pending' | 'approved' | 'rejected') => void;
  updateUserRole: (email: string, role: 'admin' | 'operador') => void;
  
  // Invite management
  createInvite: (createdBy: string, role: 'admin' | 'operador') => Invite;
  getInvite: (code: string) => Invite | undefined;
  useInvite: (code: string, email: string) => boolean;
  deleteInvite: (code: string) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);
const generateInviteCode = () => Math.random().toString(36).substring(2, 10).toUpperCase();

// Admin emails that are auto-approved
const ADMIN_EMAILS = ['admin@example.com'];

export const useUsersStore = create<UsersStore>()(
  persist(
    (set, get) => ({
      users: [],
      invites: [],

      addUser: (userData) => {
        const isAdmin = ADMIN_EMAILS.includes(userData.email);
        const newUser: AppUser = {
          ...userData,
          id: generateId(),
          role: isAdmin ? 'admin' : userData.role,
          status: isAdmin ? 'approved' : userData.status,
          createdAt: new Date().toISOString(),
        };
        
        set(state => ({
          users: [...state.users, newUser]
        }));
        
        return newUser;
      },

      getUser: (email) => {
        return get().users.find(u => u.email === email);
      },

      updateUserStatus: (email, status) => {
        set(state => ({
          users: state.users.map(u => 
            u.email === email ? { ...u, status } : u
          )
        }));
      },

      updateUserRole: (email, role) => {
        set(state => ({
          users: state.users.map(u => 
            u.email === email ? { ...u, role } : u
          )
        }));
      },

      createInvite: (createdBy, role) => {
        const invite: Invite = {
          code: generateInviteCode(),
          createdBy,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          role,
          used: false,
        };
        
        set(state => ({
          invites: [...state.invites, invite]
        }));
        
        return invite;
      },

      getInvite: (code) => {
        return get().invites.find(i => i.code === code && !i.used);
      },

      useInvite: (code, email) => {
        const invite = get().invites.find(i => i.code === code && !i.used);
        if (!invite) return false;
        
        if (new Date(invite.expiresAt) < new Date()) return false;
        
        set(state => ({
          invites: state.invites.map(i => 
            i.code === code ? { ...i, used: true, usedBy: email } : i
          )
        }));
        
        return true;
      },

      deleteInvite: (code) => {
        set(state => ({
          invites: state.invites.filter(i => i.code !== code)
        }));
      },
    }),
    {
      name: 'cpa-users-storage',
    }
  )
);
