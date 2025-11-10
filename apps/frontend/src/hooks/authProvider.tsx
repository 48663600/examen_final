import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { setAuthToken, toApiError } from '../lib/api';
import { AuthContext, AuthUser, AuthContextValue, useAuth } from './useAuth';

const STORAGE_KEY = 'restaurant_reservations_auth';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as { token: string; email: string; role?: string };
      setToken(parsed.token);
      setUser({ email: parsed.email, role: parsed.role });
      setAuthToken(parsed.token);
    }
    setLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const { data } = await api.post<{ accessToken: string; role?: string }>('/auth/login', { email, password });
        setToken(data.accessToken);
        setUser({ email, role: data.role ?? 'admin' });
        setAuthToken(data.accessToken);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: data.accessToken, email, role: data.role }));
        toast.success('Inicio de sesion correcto');
        navigate('/');
      } catch (error) {
        const err = toApiError(error);
        toast.error(err.message ?? 'Credenciales invalidas');
      }
    },
    [navigate],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setAuthToken(undefined);
    localStorage.removeItem(STORAGE_KEY);
    toast.success('Sesion finalizada');
    navigate('/login');
  }, [navigate]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      logout,
    }),
    [loading, login, logout, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return null;
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
};
