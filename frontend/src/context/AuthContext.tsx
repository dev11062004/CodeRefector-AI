import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  loginWithGitHub: () => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  signInStatus?: 'github' | 'demo' | null;
  signInMessage?: string | null;
  dismissSignInMessage?: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [signInStatus, setSignInStatus] = useState<AuthContextType['signInStatus']>(null);
  const [signInMessage, setSignInMessage] = useState<string | null>(null);

  const refreshUser = async () => {
    const token = localStorage.getItem('AUTH_TOKEN');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const profile = await api.getCurrentUser();
      setUser(profile);
    } catch (e) {
      console.warn('Failed to load user session:', e);
      localStorage.removeItem('AUTH_TOKEN');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const token = params.get('auth_token');
    const error = params.get('auth_error');
    if (token || error) {
      if (token) {
        localStorage.setItem('AUTH_TOKEN', token);
      }
      if (error) {
        setSignInMessage(error === 'denied'
          ? 'GitHub sign-in was canceled. You can try again or open the demo.'
          : 'GitHub sign-in could not be completed. Please try again or open the demo.');
      }
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }

    refreshUser();
  }, []);

  const loginWithGitHub = async () => {
    if (signInStatus) return;
    setSignInStatus('github');
    setSignInMessage(null);
    try {
      const data = await api.getGitHubAuthUrl();
      if (data.configured && data.url) {
        window.location.href = data.url;
      } else {
        setSignInMessage(user?.is_demo
          ? 'GitHub sign-in is unavailable on this deployment.'
          : 'GitHub sign-in is unavailable on this deployment. You can still open the demo.');
      }
    } catch {
      setSignInMessage('Could not reach the sign-in service. Please try again.');
    } finally {
      setSignInStatus(null);
    }
  };

  const loginDemo = async () => {
    if (signInStatus) return;
    setSignInStatus('demo');
    setSignInMessage(null);
    try {
      const res = await api.demoLogin();
      localStorage.setItem('AUTH_TOKEN', res.access_token);
      setUser(res.user);
    } catch {
      setSignInMessage('Could not open the demo. Please try again.');
    } finally {
      setSignInStatus(null);
    }
  };

  const logout = () => {
    localStorage.removeItem('AUTH_TOKEN');
    setSignInMessage(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginWithGitHub,
        loginDemo,
        logout,
        refreshUser,
        signInStatus,
        signInMessage,
        dismissSignInMessage: () => setSignInMessage(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
