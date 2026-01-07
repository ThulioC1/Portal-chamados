
"use client";

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast'; 
import { sendEmailAction } from '@/actions/send-email';

interface AuthContextType {
  user: User | null;
  users: User[]; 
  login: (email: string, passwordAttempt: string, nameForSignup?: string) => void;
  logout: () => void;
  loading: boolean;
  updateUser: (updatedUser: User) => void; 
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (email: string, token: string, newPassword: string) => Promise<boolean>;
  adminResetUserPassword: (targetUserIdOrEmail: string, newPassword: string) => Promise<boolean>;
  adminCreateUser: (name: string, email: string, password: string, isAdmin: boolean) => Promise<User | null>;
  toggleUserSuspension: (targetUserId: string) => Promise<boolean>;
  adminDeleteUser: (targetUserId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL_ADDRESS = "thuliocosta8@gmail.com";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

const MOCK_USERS_INITIAL: User[] = [
  { id: 'user1', email: 'user@example.com', name: 'Demo User', password: 'passwordUser', isAdmin: false, isSuspended: false },
  { id: 'user2', email: 'test@example.com', name: 'Test User', password: 'passwordTest', isAdmin: false, isSuspended: false },
  { id: 'admin_old', email: 'ti@andrademarinholmf.com.br', name: 'Admin Antigo', password: 'passwordAdminOld', isAdmin: false, isSuspended: false },
  { id: 'admin1', email: ADMIN_EMAIL_ADDRESS, name: 'Thulio Costa', password: 'NovaSenhaAdmin123', isAdmin: true, isSuspended: false },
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
        currentUsers = currentUsers.map(u => {
          const mockUser = MOCK_USERS_INITIAL.find(mu => mu.id === u.id || mu.email === u.email);
          return {
            ...u,
            isAdmin: u.email === ADMIN_EMAIL_ADDRESS,
            password: u.password || mockUser?.password,
            isSuspended: u.isSuspended === undefined ? false : u.isSuspended,
          };
        });
        // Ensure admin user exists and is admin
        if (!currentUsers.some(u => u.email === ADMIN_EMAIL_ADDRESS)) {
            const adminUser = MOCK_USERS_INITIAL.find(u => u.email === ADMIN_EMAIL_ADDRESS)!;
            currentUsers.push(adminUser);
        } else {
            currentUsers = currentUsers.map(u => u.email === ADMIN_EMAIL_ADDRESS ? {...u, isAdmin: true} : u);
        }

      } catch (e) {
        console.error("Failed to parse users from localStorage", e);
        currentUsers = MOCK_USERS_INITIAL; 
        localStorage.setItem('amlmfAllUsers', JSON.stringify(MOCK_USERS_INITIAL.map(u => ({ ...u, isAdmin: u.email === ADMIN_EMAIL_ADDRESS, isSuspended: false }))));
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
         localStorage.removeItem('amlmfUser'); 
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

      sendEmailAction({
        to: newUser.email,
        subject: "Bem-vindo(a) à Central de Ajuda AMLMF!",
        html: `<h1>Olá ${newUser.name},</h1><p>Sua conta na Central de Ajuda AMLMF foi criada com sucesso.</p><p>Você já pode <a href="${APP_URL}/login">fazer login</a>.</p><p>Atenciosamente,<br/>Equipe AMLMF</p>`,
      });
      sendEmailAction({
        to: ADMIN_EMAIL_ADDRESS,
        subject: "Novo Usuário Cadastrado na Central de Ajuda AMLMF",
        html: `<h1>Novo Usuário</h1><p>Um novo usuário se cadastrou no sistema:</p><ul><li>Nome: ${newUser.name}</li><li>Email: ${newUser.email}</li></ul><p>Atenciosamente,<br/>Sistema AMLMF</p>`,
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
  
  const requestPasswordReset = async (email: string) => {
    const userToReset = users.find(u => u.email === email);
    // Always show a generic message to prevent user enumeration
    toast({
      title: "Instruções Enviadas (ou Simuladas)",
      description: "Se uma conta com este e-mail existir, instruções para redefinir a senha foram enviadas.",
      duration: 7000,
    });

    if (userToReset) {
      const token = `token_${Date.now()}_${Math.random()}`;
      const expires = Date.now() + 3600 * 1000; // Token expires in 1 hour

      const updatedUsers = users.map(u => 
        u.id === userToReset.id ? { ...u, resetPasswordToken: token, resetPasswordExpires: expires } : u
      );
      setUsers(updatedUsers);
      saveUsersToLocalStorage(updatedUsers);

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
      const resetLink = `${appUrl}/reset-password?email=${encodeURIComponent(email)}&token=${token}`;

      const emailHtml = `
        <h1>Redefinição de Senha</h1>
        <p>Olá,</p>
        <p>Você solicitou a redefinição da sua senha para a Central de Ajuda AMLMF.</p>
        <p>Clique no link abaixo para criar uma nova senha. Este link é válido por 1 hora:</p>
        <p><a href="${resetLink}">${resetLink}</a></p>
        <p>Se você não solicitou isso, pode ignorar este e-mail.</p>
        <p>Atenciosamente,<br/>Equipe AMLMF</p>
      `;

      await sendEmailAction({
        to: email,
        subject: "Instruções para Redefinição de Senha - Central de Ajuda AMLMF",
        html: emailHtml,
      });
    }
  };


  const resetPassword = async (email: string, token: string, newPassword: string): Promise<boolean> => {
      const userToUpdate = users.find(u => u.email === email);
      
      if (!userToUpdate || userToUpdate.resetPasswordToken !== token || (userToUpdate.resetPasswordExpires ?? 0) < Date.now()) {
          return false;
      }
      
      const updatedUsersList = users.map(u => {
        if (u.id === userToUpdate.id) {
          const { resetPasswordToken, resetPasswordExpires, ...rest } = u;
          return { ...rest, password: newPassword };
        }
        return u;
      });

      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);

      if (user && user.email === email) {
        const updatedCurrentUser = { ...user, password: newPassword };
        setUser(updatedCurrentUser);
        localStorage.setItem('amlmfUser', JSON.stringify(updatedCurrentUser));
      }

      sendEmailAction({
        to: email,
        subject: "Sua Senha foi Redefinida - Central de Ajuda AMLMF",
        html: `<h1>Senha Redefinida</h1><p>Sua senha na Central de Ajuda AMLMF foi redefinida com sucesso.</p><p>Se você não realizou esta alteração, entre em contato com o suporte imediatamente.</p><p>Atenciosamente,<br/>Equipe AMLMF</p>`,
      });
      return true;
  };

  const adminResetUserPassword = async (targetUserIdOrEmail: string, newPassword: string): Promise<boolean> => {
    if (!user?.isAdmin) {
      toast({ title: "Acesso Negado", description: "Apenas administradores podem resetar senhas.", variant: "destructive" });
      return false;
    }
    let userFound: User | null = null;
    const updatedUsersList = users.map(u => {
      if (u.id === targetUserIdOrEmail || u.email === targetUserIdOrEmail) {
        userFound = u;
        return { ...u, password: newPassword };
      }
      return u;
    });

    if (userFound) {
      const targetUser = userFound as User; // Guaranteed to be User by this point
      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);
      toast({ title: "Senha Resetada", description: `A senha do usuário ${targetUser.name} foi alterada.` });

      sendEmailAction({
        to: targetUser.email,
        subject: "Sua Senha foi Redefinida por um Administrador - Central de Ajuda AMLMF",
        html: `<h1>Senha Redefinida por Administrador</h1><p>Olá ${targetUser.name},</p><p>A senha da sua conta na Central de Ajuda AMLMF foi redefinida por um administrador.</p><p>Sua nova senha temporária é: <strong>${newPassword}</strong></p><p>Recomendamos que você faça login e altere esta senha o mais rápido possível na seção "Meu Perfil".</p><p>Atenciosamente,<br/>Equipe de Administração AMLMF</p>`,
      });
      return true;
    } else {
      toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
      return false;
    }
  };

  const adminCreateUser = async (name: string, email: string, password: string, isAdminFlag: boolean): Promise<User | null> => {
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
      isAdmin: email === ADMIN_EMAIL_ADDRESS ? true : isAdminFlag,
      isSuspended: false,
    };
    const updatedUsersList = [...users, newUser];
    setUsers(updatedUsersList);
    saveUsersToLocalStorage(updatedUsersList);
    toast({ title: "Usuário Criado", description: `O usuário ${name} foi criado com sucesso.` });
    
    sendEmailAction({
        to: newUser.email,
        subject: "Sua Conta foi Criada - Central de Ajuda AMLMF",
        html: `<h1>Conta Criada por Administrador</h1><p>Olá ${newUser.name},</p><p>Uma conta foi criada para você na Central de Ajuda AMLMF por um administrador.</p><p>Seu e-mail de login é: ${newUser.email}</p><p>Sua senha temporária é: <strong>${password}</strong></p><p>Você pode fazer login em: <a href="${APP_URL}/login">${APP_URL}/login</a></p><p>Recomendamos que você altere esta senha o mais rápido possível na seção "Meu Perfil" após o login.</p><p>Atenciosamente,<br/>Equipe de Administração AMLMF</p>`,
    });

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

    let userToToggle: User | undefined;
    let newSuspensionState = false;
    const updatedUsersList = users.map(u => {
      if (u.id === targetUserId) {
        userToToggle = u;
        newSuspensionState = !u.isSuspended;
        return { ...u, isSuspended: newSuspensionState };
      }
      return u;
    });

    if (userToToggle) {
      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);
      toast({ title: "Status do Usuário Alterado", description: `Usuário ${userToToggle.name} ${newSuspensionState ? 'suspenso' : 'reativado'}.` });
      
      sendEmailAction({
        to: userToToggle.email,
        subject: `Sua Conta foi ${newSuspensionState ? 'Suspensa' : 'Reativada'} - Central de Ajuda AMLMF`,
        html: `<h1>Status da Conta Alterado</h1><p>Olá ${userToToggle.name},</p><p>O status da sua conta na Central de Ajuda AMLMF foi alterado para: <strong>${newSuspensionState ? 'Suspensa' : 'Ativa'}</strong>.</p>${newSuspensionState ? '<p>Você não poderá acessar o sistema enquanto sua conta estiver suspensa. Entre em contato com um administrador para mais informações.</p>' : '<p>Você já pode acessar o sistema normalmente.</p>'}<p>Atenciosamente,<br/>Equipe de Administração AMLMF</p>`,
      });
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
    if (targetUser && updatedUsersList.length < users.length) {
      setUsers(updatedUsersList);
      saveUsersToLocalStorage(updatedUsersList);
      toast({ title: "Usuário Excluído", description: `O usuário ${targetUser.name} foi excluído com sucesso.` });
      
      sendEmailAction({
        to: targetUser.email,
        subject: "Sua Conta foi Excluída - Central de Ajuda AMLMF",
        html: `<h1>Conta Excluída</h1><p>Olá ${targetUser.name},</p><p>Sua conta na Central de Ajuda AMLMF foi excluída por um administrador.</p><p>Se você acredita que isso foi um erro, entre em contato com o suporte.</p><p>Atenciosamente,<br/>Equipe de Administração AMLMF</p>`,
      });
      return true;
    } else {
      toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, users, login, logout, loading, updateUser, requestPasswordReset, resetPassword, adminResetUserPassword, adminCreateUser, toggleUserSuspension, adminDeleteUser }}>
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
