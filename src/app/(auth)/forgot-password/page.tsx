
"use client";

import { Button } from "@/components/ui/button";
import { CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { sendEmailAction } from "@/actions/send-email";

const formSchema = z.object({
  email: z.string().email({ message: "Endereço de e-mail inválido." }),
});

export default function ForgotPasswordPage() {
  const { users } = useAuth(); 
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    const emailExists = users.some(user => user.email === values.email);

    if (emailExists) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
      const resetLink = `${appUrl}/reset-password?email=${encodeURIComponent(values.email)}&token=SIMULATED_TOKEN`; // Token é simulado

      const emailHtml = `
        <h1>Redefinição de Senha</h1>
        <p>Olá,</p>
        <p>Você solicitou a redefinição da sua senha para a Central de Ajuda AMLMF.</p>
        <p>Clique no link abaixo para criar uma nova senha:</p>
        <p><a href="${resetLink}">${resetLink}</a></p>
        <p>Se você não solicitou isso, pode ignorar este e-mail.</p>
        <p>Atenciosamente,<br/>Equipe AMLMF</p>
      `;

      const emailResult = await sendEmailAction({
        to: values.email,
        subject: "Instruções para Redefinição de Senha - Central de Ajuda AMLMF",
        html: emailHtml,
      });

      if (emailResult.success) {
        toast({
          title: "Instruções Enviadas (ou Simuladas)",
          description: "Se uma conta com este e-mail existir, instruções para redefinir a senha foram enviadas.",
          duration: 7000,
        });
        // router.push(`/login`); // Opcional: redirecionar para login ou mostrar mensagem de sucesso na página
      } else {
         toast({
          title: "Erro ao Enviar E-mail",
          description: emailResult.message || "Não foi possível enviar o e-mail de redefinição. Tente novamente.",
          variant: "destructive",
        });
      }
    } else {
      // Mesmo que o e-mail não exista, mostramos uma mensagem genérica para não revelar informações.
      toast({
        title: "Instruções Enviadas (ou Simuladas)",
        description: "Se uma conta com este e-mail existir, instruções para redefinir a senha foram enviadas.",
        duration: 7000,
      });
    }
    setIsLoading(false);
  }

  return (
    <>
      <CardHeader className="p-0 pb-6 text-center">
        <CardTitle className="text-2xl font-headline">Redefinir Senha</CardTitle>
        <CardDescription>
          Insira seu e-mail para receber instruções de redefinição de senha.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail</FormLabel>
                <FormControl>
                  <Input placeholder="voce@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Enviando..." : "Enviar Instruções"}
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
