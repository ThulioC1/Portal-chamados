
"use client";

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  users: User[]; 
  login: (email: string, name?: string) => void;
  logout: () => void;
  loading: boolean;
  updateUser: (updatedUser: User) => void; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL_ADDRESS = "ti@andrademarinholmf.com.br";

const MOCK_USERS_INITIAL: User[] = [
  { id: 'user1', email: 'user@example.com', name: 'Demo User', isAdmin: false, isSuspended: false },
  { id: 'user2', email: 'test@example.com', name: 'Test User', isAdmin: false, isSuspended: false },
  { id: 'admin1', email: ADMIN_EMAIL_ADDRESS, name: 'Admin AMLMF', isAdmin: true, isSuspended: false },
];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS_INITIAL); 
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('amlmfUser');
    const storedUsers = localStorage.getItem('amlmfAllUsers');

    let currentUsers = MOCK_USERS_INITIAL;
    if (storedUsers) {
      currentUsers = JSON.parse(storedUsers);
      // Ensure admin status is correctly set based on ADMIN_EMAIL_ADDRESS for all users in the list
      currentUsers = currentUsers.map(u => ({ ...u, isAdmin: u.email === ADMIN_EMAIL_ADDRESS }));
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

  const login = (email: string) => {
    let foundUser = users.find(u => u.email === email);
    
    if (!foundUser) {
      const existingInInitial = MOCK_USERS_INITIAL.find(u=> u.email === email);
      if(!existingInInitial){
        foundUser = { 
          id: `temp-${Date.now()}`, 
          email, 
          name: email.split('@')[0], 
          isAdmin: email === ADMIN_EMAIL_ADDRESS,
          isSuspended: false 
        };
        const updatedUsersList = [...users, foundUser];
        setUsers(updatedUsersList);
        localStorage.setItem('amlmfAllUsers', JSON.stringify(updatedUsersList));
      } else {
        foundUser = {...existingInInitial, isAdmin: existingInInitial.email === ADMIN_EMAIL_ADDRESS};
      }
    } else {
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
        console.error("Falha no login, usuário não encontrado ou criado.");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('amlmfUser');
    router.push('/login');
  };

  const updateUser = (updatedUser: User) => {
    // Recalculate isAdmin status based on email, in case email was changed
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
