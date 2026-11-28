'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminUser } from '@/types';
import { api } from '@/services/api';

interface AdminAuthContextType {
  admin: AdminUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

const TOKEN_KEY = 'atelier_admin_token';
const ADMIN_USER_KEY = 'atelier_admin_user';

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedAdmin = localStorage.getItem(ADMIN_USER_KEY);

        if (storedToken && storedAdmin && storedAdmin !== 'undefined') {
          try {
            const parsed = JSON.parse(storedAdmin);
            setToken(storedToken);
            setAdmin(parsed);

            // Verify token validity with backend
            try {
              const res = await api.adminMe();
              if (res.success && res.data) {
                setAdmin(res.data);
                localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(res.data));
              }
            } catch {
              logout();
            }
          } catch (e) {
            console.error('Invalid admin session stored', e);
            logout();
          }
        }
      } catch (e) {
        console.error('Failed to initialize admin session', e);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.adminLogin(email, password);
      if (res.success && res.data) {
        setToken(res.data.token);
        setAdmin(res.data.admin);
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(res.data.admin));
        router.push('/admin');
      } else {
        throw new Error(res.message || 'Login failed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    router.push('/admin/login');
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        token,
        isLoading,
        login,
        logout,
        isAuthenticated: !!token && !!admin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
