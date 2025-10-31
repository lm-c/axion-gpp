'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AuthResponse } from '@/types/auth';
import { api } from '@/lib/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (loginOrEmail: string, password: string, rememberMe = false) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await api.post('/auth/login', {
            login: loginOrEmail,
            password,
          });

          // Backend retorna { success, message, data: { user, tokens } }
          const { data } = response.data;
          const user = {
            id: data.user.id,
            name: data.user.fullName,
            email: data.user.email,
            login: data.user.login,
            profile: data.user.profile,
            isActive: data.user.status === 'ATIVO',
            createdAt: data.user.createdAt,
            updatedAt: data.user.updatedAt,
          } as User;
          const accessToken = data.tokens.accessToken;
          const refreshToken = data.tokens.refreshToken;
          
          localStorage.setItem('token', accessToken);
          localStorage.setItem('refreshToken', refreshToken);
          localStorage.setItem('user', JSON.stringify(user));
          
          if (rememberMe) {
            localStorage.setItem('rememberMe', 'true');
          }

          set({ user, token: accessToken, isLoading: false });
          
          // Redirecionar para dashboard
          window.location.href = '/dashboard';
        } catch (err) {
          const e = err as { response?: { data?: { error?: string; message?: string } } } | Error;
          const errorMessage = (typeof e === 'object' && 'response' in e && e.response?.data?.error) ||
            (typeof e === 'object' && 'response' in e && e.response?.data?.message) ||
            (e instanceof Error ? e.message : 'Login ou senha inválidos');
          set({ error: errorMessage ?? 'Login ou senha inválidos', isLoading: false });
          throw err;
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('rememberMe');
        set({ user: null, token: null });
        window.location.href = '/login';
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);