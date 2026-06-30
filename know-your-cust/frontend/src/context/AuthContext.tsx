import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

export interface UserSession {
  token: string;
  id: string;
  username: string;
  email: string;
  role: 'ROLE_CUSTOMER' | 'ROLE_BANK_OFFICER' | 'ROLE_ISSUER' | 'ROLE_ADMIN';
  profileId?: string;
}

interface AuthContextType {
  user: UserSession | null;
  loading: boolean;
  login: (loginData: any) => Promise<UserSession>;
  register: (registerData: any) => Promise<UserSession>;
  logout: () => void;
  updateProfileId: (profileId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Restore session from localStorage
    const savedToken = localStorage.getItem('kyc_token');
    const savedUser = localStorage.getItem('kyc_user');

    if (savedToken && savedUser) {
      try {
        const parsedUser: UserSession = JSON.parse(savedUser);
        setUser(parsedUser);
      } catch (e) {
        console.error('Failed to parse cached user session', e);
        logout();
      }
    }
    setLoading(false);
  }, []);

  const login = async (loginData: any): Promise<UserSession> => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', loginData);
      const sessionData: UserSession = response.data;
      
      localStorage.setItem('kyc_token', sessionData.token);
      localStorage.setItem('kyc_user', JSON.stringify(sessionData));
      setUser(sessionData);
      return sessionData;
    } finally {
      setLoading(false);
    }
  };

  const register = async (registerData: any): Promise<UserSession> => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', registerData);
      const sessionData: UserSession = response.data;
      
      localStorage.setItem('kyc_token', sessionData.token);
      localStorage.setItem('kyc_user', JSON.stringify(sessionData));
      setUser(sessionData);
      return sessionData;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('kyc_token');
    localStorage.removeItem('kyc_user');
    setUser(null);
  };

  const updateProfileId = (profileId: string) => {
    if (user) {
      const updatedUser = { ...user, profileId };
      localStorage.setItem('kyc_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfileId }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
