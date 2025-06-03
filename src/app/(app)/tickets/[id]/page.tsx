
"use client";

import { PageHeader } from '@/components/PageHeader';
import { TicketDetailView } from '@/components/tickets/TicketDetailView';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTickets } from '@/contexts/TicketContext';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation'; 
import { initialTicketsData } from '@/lib/mock-data';

// Required for `output: 'export'` with dynamic routes
export async function generateStaticParams() {
  // Pre-render paths for initial mock tickets
  // Tickets created client-side will still work via client-side routing
  return initialTicketsData.map(ticket => ({
    id: ticket.id,
  }));
}

export default function TicketDetailPage() {
  const params = useParams();
  const ticketId = params.id as string;
  const { getTicketById, loading } = useTickets();
  
  // Attempt to get ticket from context first (covers dynamically created tickets)
  let ticket = getTicketById(ticketId);

  // If not found in context (e.g., during static build or if context hasn't loaded yet),
  // and it's one of the initial tickets, use data from initialTicketsData.
  // This helps ensure the page can be statically generated for initial mock data.
  if (!ticket && initialTicketsData.find(t => t.id === ticketId)) {
     ticket = initialTicketsData.find(t => t.id === ticketId);
  }


  if (loading && !ticket) { // Show loading skeleton only if ticket is not yet available from any source
    return (
      <div>
        <PageHeader title="Carregando Chamado..." />
        <Skeleton className="h-screen w-full" />
      </div>
    );
  }

  if (!ticket) {
    // If still no ticket after loading and checking initial data, then it's a true notFound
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
