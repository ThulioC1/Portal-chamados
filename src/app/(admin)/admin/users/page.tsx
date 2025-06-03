
"use client";

import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { PlusCircle, UserPlus, Edit, Trash2, KeyRound, Slash, CheckCircle2, ShieldAlert } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import type { User } from '@/types';

import { CreateUserDialog } from '@/components/admin/users/CreateUserDialog';
import { ResetPasswordDialog } from '@/components/admin/users/ResetPasswordDialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

export default function AdminUsersPage() {
  const { users, toggleUserSuspension, adminDeleteUser, user: currentUser } = useAuth();
  const { toast } = useToast();
  const [isCreateUserDialogOpen, setIsCreateUserDialogOpen] = useState(false);
  const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] = useState(false);
  const [selectedUserForPasswordReset, setSelectedUserForPasswordReset] = useState<User | null>(null);

  const handleToggleSuspension = async (userId: string, userName: string, currentSuspension: boolean) => {
    if (currentUser?.id === userId) {
      toast({ title: "Ação Inválida", description: "Você não pode suspender sua própria conta.", variant: "destructive"});
      return;
    }
    await toggleUserSuspension(userId);
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
     if (currentUser?.id === userId) {
      toast({ title: "Ação Inválida", description: "Você não pode excluir sua própria conta.", variant: "destructive"});
      return;
    }
    const userToDelete = users.find(u => u.id === userId);
    if (userToDelete?.email === "ti@andrademarinholmf.com.br") {
        toast({ title: "Ação Inválida", description: "A conta de administrador principal não pode ser excluída.", variant: "destructive"});
        return;
    }
    await adminDeleteUser(userId);
  };

  const openResetPasswordDialog = (user: User) => {
    setSelectedUserForPasswordReset(user);
    setIsResetPasswordDialogOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Gerenciamento de Usuários"
        description="Visualize, crie e gerencie todos os usuários do sistema."
        actions={
          <Button onClick={() => setIsCreateUserDialogOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" /> Novo Usuário
          </Button>
        }
      />

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Lista de Usuários</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead className="text-center">Admin</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell className="text-center">
                    {user.isAdmin ? (
                      <Badge variant="default" className="bg-green-600 hover:bg-green-700">Sim</Badge>
                    ) : (
                      <Badge variant="secondary">Não</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {user.isSuspended ? (
                       <Badge variant="destructive">Suspenso</Badge>
                    ) : (
                       <Badge variant="default" className="bg-blue-500 hover:bg-blue-600">Ativo</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="outline" size="sm" onClick={() => openResetPasswordDialog(user)} title="Resetar Senha">
                      <KeyRound className="h-4 w-4" />
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" title={user.isSuspended ? "Reativar Usuário" : "Suspender Usuário"} disabled={currentUser?.id === user.id || user.email === "ti@andrademarinholmf.com.br" && user.isSuspended}>
                          {user.isSuspended ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <Slash className="h-4 w-4 text-orange-500" />}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirmar {user.isSuspended ? "Reativação" : "Suspensão"} de Usuário?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Você tem certeza que deseja {user.isSuspended ? "reativar" : "suspender"} o usuário {user.name}?
                            {user.isSuspended ? " Ele poderá acessar o sistema novamente." : " Ele não poderá mais acessar o sistema."}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleToggleSuspension(user.id, user.name, user.isSuspended || false)}
                            className={user.isSuspended ? "bg-green-600 hover:bg-green-700" : "bg-orange-500 hover:bg-orange-600"}
                          >
                            Confirmar {user.isSuspended ? "Reativação" : "Suspensão"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" title="Excluir Usuário" disabled={currentUser?.id === user.id || user.email === "ti@andrademarinholmf.com.br"}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirmar Exclusão de Usuário?</AlertDialogTitle>
                          <AlertDialogDescription>
                            <ShieldAlert className="h-10 w-10 text-destructive mx-auto mb-2" />
                            Esta ação é irreversível! Você tem certeza que deseja excluir permanentemente o usuário {user.name}? Todos os dados associados podem ser perdidos.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDeleteUser(user.id, user.name)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            Confirmar Exclusão
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {isCreateUserDialogOpen && (
        <CreateUserDialog
          isOpen={isCreateUserDialogOpen}
          onClose={() => setIsCreateUserDialogOpen(false)}
        />
      )}

      {selectedUserForPasswordReset && isResetPasswordDialogOpen && (
        <ResetPasswordDialog
          isOpen={isResetPasswordDialogOpen}
          onClose={() => {
            setIsResetPasswordDialogOpen(false);
            setSelectedUserForPasswordReset(null);
          }}
          user={selectedUserForPasswordReset}
        />
      )}
    </div>
  );
}

    