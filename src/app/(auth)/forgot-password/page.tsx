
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

const formSchema = z.object({
  email: z.string().email({ message: "Endereço de e-mail inválido." }),
});

export default function ForgotPasswordPage() {
  const { users } = useAuth(); // Apenas para verificar se o email existe no mock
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
      // Em um app real, aqui você enviaria um e-mail com um link de reset.
      console.log(`%c[SIMULAÇÃO DE E-MAIL]%c Instruções de Redefinição de Senha`, "color: green; font-weight: bold;", "color: inherit;");
      console.log(`  Para: ${values.email}`);
      console.log(`  Assunto: Redefina sua senha na Central de Ajuda AMLMF`);
      console.log(`  Corpo: Para redefinir sua senha, clique no link (simulado): ${window.location.origin}/reset-password?email=${encodeURIComponent(values.email)}&token=SIMULATED_TOKEN`);
      
      toast({
        title: "E-mail Encontrado (Simulação)",
        description: "Redirecionando para a página de redefinição de senha.",
      });
      router.push(`/reset-password?email=${encodeURIComponent(values.email)}`);
    } else {
      toast({
        title: "Instruções (Simuladas) Enviadas",
        description: "Se uma conta com este e-mail existir, instruções para redefinir a senha foram (simuladamente) enviadas.",
        duration: 5000,
      });
    }
    setIsLoading(false);
  }

  return (
    <>
      <CardHeader className="p-0 pb-6 text-center">
        <CardTitle className="text-2xl font-headline">Redefinir Senha</CardTitle>
        <CardDescription>
          Insira seu e-mail para (simular) o processo de redefinição de senha.
          <br />
          <strong className="text-destructive">Nota: Este é um fluxo simulado e não seguro para produção.</strong>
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
            {isLoading ? "Verificando..." : "Continuar"}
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
