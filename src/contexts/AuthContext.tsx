
"use client";

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  login: (email: string, name?: string) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user data
const MOCK_USERS: User[] = [
  { id: 'user1', email: 'user@example.com', name: 'Demo User' },
  { id: 'user2', email: 'test@example.com', name: 'Test User' },
];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Simulate checking for an existing session
    const storedUser = localStorage.getItem('amlmfUser'); // Alterado nome da chave localStorage
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (email: string) => {
    // Find or create a mock user
    let foundUser = MOCK_USERS.find(u => u.email === email);
    if (!foundUser) {
      // For demo, allow any email to "login" by creating a temporary user profile
      // In a real app, this would be a backend validation
      foundUser = { id: `temp-${Date.now()}`, email, name: email.split('@')[0] };
    }
    setUser(foundUser);
    localStorage.setItem('amlmfUser', JSON.stringify(foundUser)); // Alterado nome da chave localStorage
    router.push('/dashboard');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('amlmfUser'); // Alterado nome da chave localStorage
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
