
"use client";

import { PageHeader } from '@/components/PageHeader';
import { TicketDetailView } from '@/components/tickets/TicketDetailView';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTickets } from '@/contexts/TicketContext';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
// A importação de initialTicketsData para fallback não é tão crítica sem exportação estrita,
// mas pode ser mantida se houver um estado de carregamento inicial do contexto.
import { initialTicketsData } from '@/lib/mock-data';

export default function TicketDetailClientPage() {
  const params = useParams();
  const ticketId = params.id as string;
  const { getTicketById, loading } = useTickets();

  // Tenta obter o ticket do contexto primeiro
  let ticket = getTicketById(ticketId);

  // Se não encontrado no contexto e for um dos tickets iniciais (útil durante o carregamento inicial do contexto)
  if (!ticket && initialTicketsData.find(t => t.id === ticketId)) {
     ticket = initialTicketsData.find(t => t.id === ticketId);
  }


  if (loading && !ticket) { 
    return (
      <div>
        <PageHeader title="Carregando Chamado..." />
        <Skeleton className="h-screen w-full" />
      </div>
    );
  }

  if (!ticket) {
    notFound();
  }
  
  return (
    <div>
      <PageHeader
        title={`Detalhes do Chamado`}
        actions={
          <Button variant="outline" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o Painel
            </Link>
          </Button>
        }
      />
      <TicketDetailView initialTicket={ticket} />
    </div>
  );
}
