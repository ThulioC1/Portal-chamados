
"use client";

import { PageHeader } from '@/components/PageHeader';
import { TicketDetailView } from '@/components/tickets/TicketDetailView';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTickets } from '@/contexts/TicketContext';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation'; // useParams to get ID

export default function TicketDetailPage() {
  const params = useParams();
  const ticketId = params.id as string;
  const { getTicketById, loading } = useTickets();
  
  const ticket = getTicketById(ticketId);

  if (loading) {
    return (
      <div>
        <PageHeader title="Carregando Ticket..." />
        <Skeleton className="h-screen w-full" />
      </div>
    );
  }

  if (!ticket) {
    notFound(); // Or redirect to a "ticket not found" page
  }
  
  return (
    <div>
      <PageHeader
        title={`Detalhes do Ticket`}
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
