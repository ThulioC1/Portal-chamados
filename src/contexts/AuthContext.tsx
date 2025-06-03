
"use client";

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast'; 

interface AuthContextType {
  user: User | null;
  users: User[]; 
  login: (email: string, passwordAttempt: string, nameForSignup?: string) => void;
  logout: () => void;
  loading: boolean;
  updateUser: (updatedUser: User) => void; 
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
  adminResetUserPassword: (targetUserIdOrEmail: string, newPassword: string) => Promise<boolean>;
  adminCreateUser: (name: string, email: string, password: string, isAdmin: boolean) => Promise<User | null>;
  toggleUserSuspension: (targetUserId: string) => Promise<boolean>;
  adminDeleteUser: (targetUserId: string) => Promise<boolean>;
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
  const { toast } = useToast(); 

  useEffect(() => {
    const storedUser = localStorage.getItem('amlmfUser');
    let storedUsersData = localStorage.getItem('amlmfAllUsers');

    let currentUsers = MOCK_USERS_INITIAL;
    if (storedUsersData) {
      try {
        currentUsers = JSON.parse(storedUsersData);
        // Ensure all users have isSuspended and password, and correct isAdmin
        currentUsers = currentUsers.map(u => {
          const mockUser = MOCK_USERS_INITIAL.find(mu => mu.id === u.id || mu.email === u.email);
          return {
            ...u,
            isAdmin: u.email === ADMIN_EMAIL_ADDRESS,
            password: u.password || mockUser?.password,
            isSuspended: u.isSuspended === undefined ? false : u.isSuspended,
          };
        });
      } catch (e) {
        console.error("Failed to parse users from localStorage", e);
        currentUsers = MOCK_USERS_INITIAL; // Fallback to initial mock
        localStorage.setItem('amlmfAllUsers', JSON.stringify(MOCK_USERS_INITIAL));
      }
    } else {
       localStorage.setItem('amlmfAllUsers', JSON.stringify(MOCK_USERS_INITIAL.map(u => ({ ...u, isAdmin: u.email === ADMIN_EMAIL_ADDRESS, isSuspended: false }))));
    }
    setUsers(currentUsers);


    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      const fullUser = currentUsers.find(u => u.id === parsedUser.id);
      if (fullUser) {
        setUser(fullUser);
      } else {
         localStorage.removeItem('amlmfUser'); // Stale user data
      }
    }
    
    setLoading(false);
  }, []);

  const saveUsersToLocalStorage = (updatedUsers: User[]) => {
    localStorage.setItem('amlmfAllUsers', JSON.stringify(updatedUsers));
  };

  const login = (email: string, passwordAttempt: string, nameForSignup?: string) => {
    let foundUser = users.find(u => u.email === email);
    
    if (foundUser) { 
      if(foundUser.isSuspended) {
        toast({
          title: "Conta Suspensa",
          description: "Esta conta está suspensa. Entre em contato com o administrador.",
          variant: "destructive",
        });
        return;
      }
      if (foundUser.password === passwordAttempt) {
        foundUser.isAdmin = foundUser.email === ADMIN_EMAIL_ADDRESS; 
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
    } else if (nameForSignup) { 
      const newUser: User = { 
        id: `user-${Date.now()}`, 
        email, 
        name: nameForSignup, 
        password: passwordAttempt, 
        isAdmin: email === ADMIN_EMAIL_ADDRESS,
        isSuspended: false 
      };
      const updatedUsersList = [...users, newUser];
      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);
      
      setUser(newUser);
      localStorage.setItem('amlmfUser', JSON.stringify(newUser));
      toast({
        title: "Conta Criada!",
        description: "Seu cadastro foi realizado com sucesso.",
      });
      if (newUser.isAdmin) { 
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    } else { 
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
    saveUsersToLocalStorage(updatedUsersList);

    if (user && user.id === finalUpdatedUser.id) {
      setUser(finalUpdatedUser);
      localStorage.setItem('amlmfUser', JSON.stringify(finalUpdatedUser));
    }
  };

  const resetPassword = async (email: string, newPassword: string): Promise<boolean> => {
    let userFound = false;
    const updatedUsersList = users.map(u => {
      if (u.email === email) {
        userFound = true;
        return { ...u, password: newPassword };
      }
      return u;
    });

    if (userFound) {
      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);
      if (user && user.email === email) {
        const updatedCurrentUser = { ...user, password: newPassword };
        setUser(updatedCurrentUser);
        localStorage.setItem('amlmfUser', JSON.stringify(updatedCurrentUser));
      }
      return true;
    }
    return false;
  };

  const adminResetUserPassword = async (targetUserIdOrEmail: string, newPassword: string): Promise<boolean> => {
    if (!user?.isAdmin) {
      toast({ title: "Acesso Negado", description: "Apenas administradores podem resetar senhas.", variant: "destructive" });
      return false;
    }
    let userFound = false;
    const updatedUsersList = users.map(u => {
      if (u.id === targetUserIdOrEmail || u.email === targetUserIdOrEmail) {
        userFound = true;
        return { ...u, password: newPassword };
      }
      return u;
    });

    if (userFound) {
      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);
      toast({ title: "Senha Resetada", description: `A senha do usuário foi alterada.` });
      return true;
    } else {
      toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
      return false;
    }
  };

  const adminCreateUser = async (name: string, email: string, password: string, isAdmin: boolean): Promise<User | null> => {
    if (!user?.isAdmin) {
      toast({ title: "Acesso Negado", description: "Apenas administradores podem criar usuários.", variant: "destructive" });
      return null;
    }
    if (users.some(u => u.email === email)) {
      toast({ title: "Erro ao Criar", description: "Este e-mail já está cadastrado.", variant: "destructive" });
      return null;
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      isAdmin: email === ADMIN_EMAIL_ADDRESS ? true : isAdmin, // Ensure admin email always results in admin
      isSuspended: false,
    };
    const updatedUsersList = [...users, newUser];
    setUsers(updatedUsersList);
    saveUsersToLocalStorage(updatedUsersList);
    toast({ title: "Usuário Criado", description: `O usuário ${name} foi criado com sucesso.` });
    return newUser;
  };

  const toggleUserSuspension = async (targetUserId: string): Promise<boolean> => {
    if (!user?.isAdmin) {
      toast({ title: "Acesso Negado", description: "Apenas administradores podem suspender usuários.", variant: "destructive" });
      return false;
    }
    if (user.id === targetUserId) {
      toast({ title: "Ação Inválida", description: "Você não pode suspender sua própria conta.", variant: "destructive"});
      return false;
    }

    let userFound = false;
    let newSuspensionState = false;
    const updatedUsersList = users.map(u => {
      if (u.id === targetUserId) {
        userFound = true;
        newSuspensionState = !u.isSuspended;
        return { ...u, isSuspended: newSuspensionState };
      }
      return u;
    });

    if (userFound) {
      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);
      toast({ title: "Status do Usuário Alterado", description: `Usuário ${newSuspensionState ? 'suspenso' : 'reativado'}.` });
      return true;
    } else {
      toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
      return false;
    }
  };

  const adminDeleteUser = async (targetUserId: string): Promise<boolean> => {
    if (!user?.isAdmin) {
      toast({ title: "Acesso Negado", description: "Apenas administradores podem excluir usuários.", variant: "destructive" });
      return false;
    }
    if (user.id === targetUserId) {
      toast({ title: "Ação Inválida", description: "Você não pode excluir sua própria conta.", variant: "destructive"});
      return false;
    }

    const targetUser = users.find(u => u.id === targetUserId);
    if (targetUser && targetUser.email === ADMIN_EMAIL_ADDRESS) {
        toast({ title: "Ação Inválida", description: "A conta de administrador principal não pode ser excluída.", variant: "destructive"});
        return false;
    }
    
    const updatedUsersList = users.filter(u => u.id !== targetUserId);
    if (updatedUsersList.length < users.length) {
      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);
      toast({ title: "Usuário Excluído", description: "O usuário foi excluído com sucesso." });
      return true;
    } else {
      toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, users, login, logout, loading, updateUser, resetPassword, adminResetUserPassword, adminCreateUser, toggleUserSuspension, adminDeleteUser }}>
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

