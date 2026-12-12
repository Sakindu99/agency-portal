import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const TOKEN_KEY = 'agency-portal-token';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  const persistToken = useCallback((nextToken) => {
    setToken(nextToken || '');
    try {
      if (nextToken) {
        localStorage.setItem(TOKEN_KEY, nextToken);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const logout = useCallback(() => {
    persistToken('');
    setUser(null);
  }, [persistToken]);

  // Verify stored JWT on mount
  useEffect(() => {
    let active = true;

    if (!token) {
      setUser(null);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    api
      .get('/auth/me')
      .then((res) => {
        if (active) {
          setUser(res.data?.user || null);
        }
      })
      .catch(() => {
        if (active) {
          persistToken('');
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token, persistToken]);

  const login = useCallback(
    async ({ email, password }) => {
      const res = await api.post('/auth/login', { email, password });
      const { token: newToken, user: loggedInUser } = res.data;
      persistToken(newToken);
      setUser(loggedInUser);
      return res.data;
    },
    [persistToken]
  );

  const register = useCallback(
    async ({ fullName, email, password }) => {
      const res = await api.post('/auth/register', { fullName, email, password });
      const { token: newToken, user: registeredUser } = res.data;
      persistToken(newToken);
      setUser(registeredUser);
      return res.data;
    },
    [persistToken]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === 'admin',
      isClient: user?.role === 'client',
      login,
      register,
      logout,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
