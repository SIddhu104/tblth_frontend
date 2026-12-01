import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getVerifiedAuthSession, setAccessToken, setCachedUser, signOut } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const initAuth = useCallback(async () => {
    try {
      const session = await getVerifiedAuthSession();
      setUser(session?.user || null);
    } catch {
      setAccessToken('');
      setCachedUser(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initAuth();
    const handleAuthChanged = () => {
      try { setUser(JSON.parse(sessionStorage.getItem('tblthUser') || 'null')); }
      catch { setUser(null); }
    };
    const handleLogout = () => { setUser(null); setAccessToken(''); setCachedUser(null); };
    window.addEventListener('tblth:auth-changed', handleAuthChanged);
    window.addEventListener('auth:logout', handleLogout);
    return () => {
      window.removeEventListener('tblth:auth-changed', handleAuthChanged);
      window.removeEventListener('auth:logout', handleLogout);
    };
  }, [initAuth]);

  const login = async (credentials) => {
    const response = await apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials), noRefresh: true });
    const data = response.data || response;
    if (!data.accessToken || !data.user) throw new Error('The server returned an incomplete login response.');
    setAccessToken(data.accessToken);
    setCachedUser(data.user);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try { await signOut(); }
    finally { setAccessToken(''); setCachedUser(null); setUser(null); }
  };

  const updateUser = (updates) => setUser((prev) => ({ ...prev, ...updates }));
  const isAdmin = user && ['admin', 'super_admin', 'content_manager', 'support_staff'].includes(user.role);
  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAdmin, isSuperAdmin, refreshUser: initAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
