
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function TicketNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center">
      <AlertTriangle className="h-16 w-16 text-destructive mb-4" />
      <h1 className="text-3xl font-bold mb-2">Chamado Não Encontrado</h1>
      <p className="text-muted-foreground mb-6">
        Desculpe, não conseguimos encontrar o chamado que você está procurando.
      </p>
      <Button asChild>
        <Link href="/dashboard">Ir para o Painel</Link>
      </Button>
    </div>
  );
}
