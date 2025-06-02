
"use client";

import { PageHeader } from '@/components/PageHeader';
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

const profileFormSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres." }).max(100),
  email: z.string().email({ message: "Endereço de e-mail inválido." }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { user, updateUser, loading } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        email: user.email,
      });
    }
  }, [user, form]);

  async function onSubmit(values: ProfileFormValues) {
    if (!user) return;

    setIsLoading(true);
    // Simular chamada de API
    await new Promise(resolve => setTimeout(resolve, 1000));

    const isAdminChangingOwnEmail = user.isAdmin && user.email !== values.email && user.email === "ti@andrademarinholmf.com.br";
    
    try {
      updateUser({
        ...user,
        name: values.name,
        email: values.email,
        // Se o admin mudar seu e-mail principal, ele deixa de ser admin pela lógica atual
        isAdmin: isAdminChangingOwnEmail ? false : user.isAdmin 
      });
      toast({
        title: "Perfil Atualizado",
        description: "Suas informações de perfil foram atualizadas com sucesso.",
      });
      if (isAdminChangingOwnEmail) {
         toast({
            title: "Aviso de Status de Administrador",
            description: "Você alterou o e-mail principal de administrador. Seu status de administrador foi removido. Para recuperá-lo, use o e-mail original.",
            variant: "destructive",
            duration: 7000,
        });
      }
    } catch (error) {
      toast({
        title: "Erro ao Atualizar Perfil",
        description: "Não foi possível atualizar suas informações. Tente novamente.",
        variant: "destructive",
      });
      console.error("Failed to update profile:", error);
    } finally {
      setIsLoading(false);
    }
  }

  if (loading || !user) {
    return (
      <div>
        <PageHeader title="Carregando Perfil..." />
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Suas Informações</CardTitle>
            <CardDescription>Atualize seu nome e e-mail de contato.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="h-10 bg-muted rounded w-full"></div>
            </div>
             <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="h-10 bg-muted rounded w-full"></div>
            </div>
            <div className="h-10 bg-muted rounded w-1/3"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isCurrentAdmin = user?.isAdmin && user.email === "ti@andrademarinholmf.com.br";

  return (
    <div>
      <PageHeader
        title="Meu Perfil"
        description="Gerencie suas informações de conta."
      />
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Suas Informações</CardTitle>
          <CardDescription>Atualize seu nome e e-mail de contato.</CardDescription>
        </CardHeader>
        <CardContent>
          {isCurrentAdmin && (
            <Alert variant="destructive" className="mb-6">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Atenção Administrador!</AlertTitle>
              <AlertDescription>
                Se você alterar o e-mail ({user.email}) associado a esta conta de administrador, você perderá o status de administrador.
              </AlertDescription>
            </Alert>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Seu nome completo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail de Contato</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="seu.email@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full sm:w-auto" disabled={isLoading}>
                {isLoading ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
