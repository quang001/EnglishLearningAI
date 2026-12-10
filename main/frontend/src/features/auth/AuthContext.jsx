import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../utils/api.js';

const AuthContext = createContext(null);

function getStoredUser() {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  useEffect(() => {
    function handleExpiredSession() {
      setUser(null);
      setAuthMode('login');
      setAuthOpen(true);
    }

    window.addEventListener('auth:expired', handleExpiredSession);
    return () => window.removeEventListener('auth:expired', handleExpiredSession);
  }, []);

  useEffect(() => {
    if (!user) return undefined;

    let stopped = false;

    async function sendHeartbeat() {
      if (stopped || document.visibilityState !== 'visible' || !navigator.onLine) return;

      try {
        await apiRequest('/auth/heartbeat', { method: 'POST' });
      } catch {
        // Auth refresh/expiry is already handled by apiRequest.
      }
    }

    sendHeartbeat();
    const intervalId = window.setInterval(sendHeartbeat, 45_000);
    return () => {
      stopped = true;
      window.clearInterval(intervalId);
    };
  }, [user]);

  async function login(email, password) {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    setUser(result.user);
    setAuthOpen(false);
    return result.user;
  }

  async function register(name, email, password) {
    const result = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    setUser(result.user);
    setAuthOpen(false);
    return result.user;
  }

  async function updateProfile(profile) {
    const result = await apiRequest('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(profile)
    });
    setUser(result.user);
    return result.user;
  }

  async function logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
        skipAuthRefresh: true
      });
    } catch {
      // Local logout should still happen if the token is already invalid.
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
  }

  function requestLogin(mode = 'login') {
    setAuthMode(mode);
    setAuthOpen(true);
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authOpen,
      authMode,
      setAuthOpen,
      setAuthMode,
      requestLogin,
      login,
      register,
      logout,
      updateProfile
    }),
    [authMode, authOpen, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
