
"use client";

import { Button } from "@/components/ui/button";
import { CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, AlertTriangle } from "lucide-react";

const formSchema = z.object({
  newPassword: z.string().min(8, { message: "A nova senha deve ter pelo menos 8 caracteres." }),
  confirmPassword: z.string().min(8, { message: "A confirmação de senha deve ter pelo menos 8 caracteres." }),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "As senhas não coincidem.",
  path: ["confirmPassword"], // Mostra o erro no campo de confirmação
});

export default function ResetPasswordForm() {
  const { resetPassword } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const token = searchParams.get("token");
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isInvalidLink, setIsInvalidLink] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });
  
  useEffect(() => {
    if (!email || !token) {
      setIsInvalidLink(true);
    }
  }, [email, token]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!email || !token) {
      toast({
        title: "Link Inválido",
        description: "Não foi possível processar sua solicitação.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    const success = await resetPassword(email, token, values.newPassword);
    setIsLoading(false);

    if (success) {
      toast({
        title: "Senha Redefinida!",
        description: "Sua senha foi alterada com sucesso. Você já pode fazer login.",
      });
      router.push("/login");
    } else {
      toast({
        title: "Link Inválido ou Expirado",
        description: "Não foi possível redefinir a senha. O link pode ter expirado. Por favor, solicite um novo.",
        variant: "destructive",
      });
      setIsInvalidLink(true);
    }
  }

  if (isInvalidLink) {
    return (
      <div className="text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-destructive mb-4" />
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-xl font-headline">Link Inválido ou Expirado</CardTitle>
          <CardDescription>
            Não foi possível processar sua solicitação de redefinição de senha.
          </CardDescription>
        </CardHeader>
        <Button variant="link" asChild className="p-0 text-sm">
          <Link href="/login">
            <ArrowLeft className="mr-1 h-4 w-4" /> Voltar para o Login
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <CardHeader className="p-0 pb-6 text-center">
        <CardTitle className="text-2xl font-headline">Crie uma Nova Senha</CardTitle>
        <CardDescription>
          Defina uma nova senha para a conta associada a: <span className="font-medium">{email}</span>.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nova Senha</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirme a Nova Senha</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Salvando..." : "Redefinir Senha"}
          </Button>
        </form>
      </Form>
      <div className="mt-6 text-center">
        <Button variant="link" asChild className="p-0 text-sm">
          <Link href="/login">
            <ArrowLeft className="mr-1 h-4 w-4" /> Voltar para o Login
          </Link>
        </Button>
      </div>
    </>
  );
}
