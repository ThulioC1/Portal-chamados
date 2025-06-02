
"use client";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTickets } from "@/contexts/TicketContext";
import { useAuth } from "@/contexts/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Paperclip, Send } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf', 'text/plain'];

const formSchema = z.object({
  subject: z.string().min(5, { message: "O assunto deve ter pelo menos 5 caracteres." }).max(100),
  name: z.string().min(1, { message: "O nome é obrigatório." }), // Will be pre-filled
  sector: z.string().min(2, { message: "O setor deve ter pelo menos 2 caracteres." }).max(50),
  company: z.string().min(2, { message: "A empresa deve ter pelo menos 2 caracteres." }).max(50),
  reason: z.string().min(20, { message: "O motivo deve ter pelo menos 20 caracteres." }).max(5000),
  attachments: z.custom<FileList>((val) => val instanceof FileList, "Please upload a valid file list")
    .refine((files) => Array.from(files).every(file => file.size <= MAX_FILE_SIZE), `O tamanho máximo do arquivo é 5MB.`)
    .refine((files) => Array.from(files).every(file => ALLOWED_FILE_TYPES.includes(file.type)), "São permitidos apenas arquivos .jpg, .png, .pdf, .txt.")
    .optional(),
});

export const TicketForm = () => {
  const { user } = useAuth();
  const { createTicket } = useTickets();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subject: "",
      name: user?.name || "",
      sector: "",
      company: "",
      reason: "",
    },
  });

  useEffect(() => {
    if (user) {
      form.setValue("name", user.name);
    }
  }, [user, form]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray = Array.from(event.target.files);
      const newFiles = [...attachedFiles, ...filesArray].slice(0, 5);
      setAttachedFiles(newFiles);
      
      const dataTransfer = new DataTransfer();
      newFiles.forEach(file => dataTransfer.items.add(file));
      form.setValue('attachments', dataTransfer.files, { shouldValidate: true });
    }
  };

  const removeFile = (fileName: string) => {
    const updatedFiles = attachedFiles.filter(file => file.name !== fileName);
    setAttachedFiles(updatedFiles);

    const dataTransfer = new DataTransfer();
    updatedFiles.forEach(file => dataTransfer.items.add(file));
    form.setValue('attachments', dataTransfer.files, { shouldValidate: true });
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      // 'name' is taken from logged-in user (userName in Ticket type), not directly from form if it's readOnly
      const newTicket = await createTicket(values.subject, values.reason, values.sector, values.company, attachedFiles);
      toast({
        title: "Ticket Criado",
        description: `Seu ticket #${newTicket.ticketNumber} foi enviado com sucesso.`,
        variant: "default",
      });
      router.push(`/tickets/${newTicket.id}`);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao criar ticket. Por favor, tente novamente.",
        variant: "destructive",
      });
      console.error("Failed to create ticket:", error);
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assunto</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Problema ao acessar sistema XPTO" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Solicitante</FormLabel>
              <FormControl>
                <Input {...field} readOnly className="bg-muted/50 cursor-not-allowed" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="sector"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Setor</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Financeiro" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Empresa</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Minha Empresa LTDA" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Motivo do Chamado</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Descreva o motivo do seu chamado em detalhes. Inclua quaisquer etapas para reproduzir, mensagens de erro, etc."
                  rows={8}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="attachments"
          render={() => ( 
            <FormItem>
              <FormLabel>Anexos (opcional, máx. 5 arquivos, 5MB cada)</FormLabel>
              <FormControl>
                <div>
                  <Input
                    type="file"
                    multiple
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept={ALLOWED_FILE_TYPES.join(",")}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full justify-start text-muted-foreground"
                    disabled={attachedFiles.length >= 5 || isLoading}
                  >
                    <Paperclip className="mr-2 h-4 w-4" /> 
                    {attachedFiles.length >= 5 ? "Máximo de 5 arquivos anexados" : "Adicionar anexos..."}
                  </Button>
                </div>
              </FormControl>
              {attachedFiles.length > 0 && (
                <div className="mt-2 space-y-2">
                  {attachedFiles.map(file => (
                    <div key={file.name} className="flex items-center justify-between p-2 border rounded-md text-sm bg-secondary/30">
                      <span className="truncate pr-2">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeFile(file.name)} disabled={isLoading}>Remover</Button>
                    </div>
                  ))}
                </div>
              )}
              <FormMessage /> 
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full sm:w-auto" disabled={isLoading}>
          {isLoading ? "Enviando..." : (<> <Send className="mr-2 h-4 w-4" /> Abrir Chamado </>)}
        </Button>
      </form>
    </Form>
  );
};
