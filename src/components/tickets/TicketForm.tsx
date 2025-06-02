
"use client";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTickets } from "@/contexts/TicketContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Paperclip, Send } from "lucide-react";
import { useState, useRef } from "react";
import type { TicketAttachment } from "@/types";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf', 'text/plain'];

const formSchema = z.object({
  title: z.string().min(5, { message: "O título deve ter pelo menos 5 caracteres." }).max(100),
  description: z.string().min(20, { message: "A descrição deve ter pelo menos 20 caracteres." }).max(5000),
  attachments: z.custom<FileList>((val) => val instanceof FileList, "Please upload a valid file list")
    .refine((files) => Array.from(files).every(file => file.size <= MAX_FILE_SIZE), `O tamanho máximo do arquivo é 5MB.`)
    .refine((files) => Array.from(files).every(file => ALLOWED_FILE_TYPES.includes(file.type)), "São permitidos apenas arquivos .jpg, .png, .pdf, .txt.")
    .optional(),
});

export const TicketForm = () => {
  const { createTicket } = useTickets();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray = Array.from(event.target.files);
      setAttachedFiles(prev => [...prev, ...filesArray].slice(0, 5)); // Limit to 5 files
       // Update form value for validation
      const dataTransfer = new DataTransfer();
      [...attachedFiles, ...filesArray].slice(0, 5).forEach(file => dataTransfer.items.add(file));
      form.setValue('attachments', dataTransfer.files, { shouldValidate: true });

    }
  };

  const removeFile = (fileName: string) => {
    setAttachedFiles(prev => prev.filter(file => file.name !== fileName));
    const dataTransfer = new DataTransfer();
    attachedFiles.filter(file => file.name !== fileName).forEach(file => dataTransfer.items.add(file));
    form.setValue('attachments', dataTransfer.files, { shouldValidate: true });

  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      const newTicket = await createTicket(values.title, values.description, attachedFiles);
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
    // setIsLoading(false); // Handled by router push or error
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Título do Problema</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Não consigo acessar minha conta" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição Detalhada</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Descreva seu problema em detalhes. Inclua quaisquer etapas para reproduzir, mensagens de erro, etc."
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
          render={({ field }) => ( 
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
                    disabled={attachedFiles.length >= 5}
                  >
                    <Paperclip className="mr-2 h-4 w-4" /> 
                    {attachedFiles.length >= 5 ? "Máximo de 5 arquivos anexados" : "Adicionar anexos..."}
                  </Button>
                </div>
              </FormControl>
              {attachedFiles.length > 0 && (
                <div className="mt-2 space-y-2">
                  {attachedFiles.map(file => (
                    <div key={file.name} className="flex items-center justify-between p-2 border rounded-md text-sm">
                      <span>{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeFile(file.name)}>Remover</Button>
                    </div>
                  ))}
                </div>
              )}
              <FormMessage /> 
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full sm:w-auto" disabled={isLoading}>
          {isLoading ? "Enviando..." : (<> <Send className="mr-2 h-4 w-4" /> Enviar Ticket </>)}
        </Button>
      </form>
    </Form>
  );
};
