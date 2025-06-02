
"use client";

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  users: User[]; // Expor a lista de usuários para delegação, etc.
  login: (email: string, name?: string) => void;
  logout: () => void;
  loading: boolean;
  updateUser: (updatedUser: User) => void; // Para futuras atualizações de usuário
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL_ADDRESS = "ti@andrademarinholmf.com.br";

// Mock user data - Certifique-se de que o admin está aqui
const MOCK_USERS_INITIAL: User[] = [
  { id: 'user1', email: 'user@example.com', name: 'Demo User', isAdmin: false, isSuspended: false },
  { id: 'user2', email: 'test@example.com', name: 'Test User', isAdmin: false, isSuspended: false },
  { id: 'admin1', email: ADMIN_EMAIL_ADDRESS, name: 'Admin AMLMF', isAdmin: true, isSuspended: false },
];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS_INITIAL); // Gerenciar lista de usuários
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('amlmfUser');
    const storedUsers = localStorage.getItem('amlmfAllUsers');

    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      // Garante que o status de admin seja re-verificado no carregamento
      parsedUser.isAdmin = parsedUser.email === ADMIN_EMAIL_ADDRESS;
      setUser(parsedUser);
    }
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    } else {
      localStorage.setItem('amlmfAllUsers', JSON.stringify(MOCK_USERS_INITIAL));
    }
    setLoading(false);
  }, []);

  const login = (email: string) => {
    let foundUser = users.find(u => u.email === email);
    
    if (!foundUser) {
      // Se o usuário não existir na lista MOCK_USERS_INITIAL e localStorage,
      // verifica se é um e-mail completamente novo para simular um novo cadastro.
      // Se for, adiciona à lista de usuários.
      // Esta lógica é simplificada para prototipagem.
      const existingInInitial = MOCK_USERS_INITIAL.find(u=> u.email === email);
      if(!existingInInitial){
        foundUser = { 
          id: `temp-${Date.now()}`, 
          email, 
          name: email.split('@')[0], 
          isAdmin: email === ADMIN_EMAIL_ADDRESS,
          isSuspended: false 
        };
        const updatedUsers = [...users, foundUser];
        setUsers(updatedUsers);
        localStorage.setItem('amlmfAllUsers', JSON.stringify(updatedUsers));
      } else {
        // Se existe no MOCK_USERS_INITIAL mas não no users (localStorage), usa o do MOCK_USERS_INITIAL
        foundUser = {...existingInInitial, isAdmin: existingInInitial.email === ADMIN_EMAIL_ADDRESS};
      }
    } else {
      // Garante que o status de admin seja verificado
      foundUser.isAdmin = foundUser.email === ADMIN_EMAIL_ADDRESS;
    }
    
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('amlmfUser', JSON.stringify(foundUser));
      if (foundUser.isAdmin) {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    } else {
        // Caso de falha de login (não deveria acontecer com a lógica acima, mas como fallback)
        console.error("Falha no login, usuário não encontrado ou criado.");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('amlmfUser');
    router.push('/login');
  };

  const updateUser = (updatedUser: User) => {
    setUsers(prevUsers => prevUsers.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (user && user.id === updatedUser.id) {
      setUser(updatedUser);
      localStorage.setItem('amlmfUser', JSON.stringify(updatedUser));
    }
    localStorage.setItem('amlmfAllUsers', JSON.stringify(users.map(u => u.id === updatedUser.id ? updatedUser : u)));
  };


  return (
    <AuthContext.Provider value={{ user, users, login, logout, loading, updateUser }}>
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
