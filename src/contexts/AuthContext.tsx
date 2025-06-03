
"use client";

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast'; // Importar useToast

interface AuthContextType {
  user: User | null;
  users: User[]; 
  login: (email: string, passwordAttempt: string, nameForSignup?: string) => void; // Modificada
  logout: () => void;
  loading: boolean;
  updateUser: (updatedUser: User) => void; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL_ADDRESS = "ti@andrademarinholmf.com.br";

const MOCK_USERS_INITIAL: User[] = [
  { id: 'user1', email: 'user@example.com', name: 'Demo User', password: 'passwordUser', isAdmin: false, isSuspended: false },
  { id: 'user2', email: 'test@example.com', name: 'Test User', password: 'passwordTest', isAdmin: false, isSuspended: false },
  { id: 'admin1', email: ADMIN_EMAIL_ADDRESS, name: 'Admin AMLMF', password: 'passwordAdmin', isAdmin: true, isSuspended: false },
];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS_INITIAL); 
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast(); // Inicializar useToast

  useEffect(() => {
    const storedUser = localStorage.getItem('amlmfUser');
    const storedUsers = localStorage.getItem('amlmfAllUsers');

    let currentUsers = MOCK_USERS_INITIAL;
    if (storedUsers) {
      currentUsers = JSON.parse(storedUsers);
      currentUsers = currentUsers.map(u => ({ 
        ...u, 
        isAdmin: u.email === ADMIN_EMAIL_ADDRESS,
        // Garantir que os usuários mock tenham senhas se não estiverem no localStorage ainda
        password: u.password || MOCK_USERS_INITIAL.find(mu => mu.id === u.id)?.password 
      }));
      setUsers(currentUsers);
    } else {
      localStorage.setItem('amlmfAllUsers', JSON.stringify(MOCK_USERS_INITIAL.map(u => ({ ...u, isAdmin: u.email === ADMIN_EMAIL_ADDRESS }))));
    }

    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      parsedUser.isAdmin = parsedUser.email === ADMIN_EMAIL_ADDRESS;
      setUser(parsedUser);
    }
    
    setLoading(false);
  }, []);

  const login = (email: string, passwordAttempt: string, nameForSignup?: string) => {
    let foundUser = users.find(u => u.email === email);
    
    if (foundUser) { // Tentativa de Login
      if (foundUser.password === passwordAttempt) {
        foundUser.isAdmin = foundUser.email === ADMIN_EMAIL_ADDRESS; // Reconfirmar status de admin
        setUser(foundUser);
        localStorage.setItem('amlmfUser', JSON.stringify(foundUser));
        if (foundUser.isAdmin) {
          router.push('/admin/dashboard');
        } else {
          router.push('/dashboard');
        }
      } else {
        toast({
          title: "Falha no Login",
          description: "E-mail ou senha incorretos.",
          variant: "destructive",
        });
      }
    } else if (nameForSignup) { // Tentativa de Cadastro (usuário não encontrado)
      const newUser: User = { 
        id: `user-${Date.now()}`, // ID único para novo usuário
        email, 
        name: nameForSignup, 
        password: passwordAttempt, // Senha fornecida no cadastro
        isAdmin: email === ADMIN_EMAIL_ADDRESS,
        isSuspended: false 
      };
      const updatedUsersList = [...users, newUser];
      setUsers(updatedUsersList);
      localStorage.setItem('amlmfAllUsers', JSON.stringify(updatedUsersList));
      
      setUser(newUser);
      localStorage.setItem('amlmfUser', JSON.stringify(newUser));
      if (newUser.isAdmin) { // Improvável no cadastro, mas por consistência
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    } else { // Tentativa de login com email não cadastrado
        toast({
          title: "Falha no Login",
          description: "Usuário não encontrado. Verifique o e-mail ou cadastre-se.",
          variant: "destructive",
        });
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('amlmfUser');
    router.push('/login');
  };

  const updateUser = (updatedUser: User) => {
    const finalUpdatedUser = {
      ...updatedUser,
      isAdmin: updatedUser.email === ADMIN_EMAIL_ADDRESS,
    };

    const updatedUsersList = users.map(u => (u.id === finalUpdatedUser.id ? finalUpdatedUser : u));
    setUsers(updatedUsersList);
    localStorage.setItem('amlmfAllUsers', JSON.stringify(updatedUsersList));

    if (user && user.id === finalUpdatedUser.id) {
      setUser(finalUpdatedUser);
      localStorage.setItem('amlmfUser', JSON.stringify(finalUpdatedUser));
    }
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
