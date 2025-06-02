
"use client";

import { PageHeader } from '@/components/PageHeader';
import { TicketListItem } from '@/components/tickets/TicketListItem';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useTickets } from '@/contexts/TicketContext';
import { PlusCircle, Search } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { useState, useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TicketStatus } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { user } = useAuth();
  const { tickets, loading: ticketsLoading } = useTickets();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');

  const userTickets = useMemo(() => {
    if (!user) return [];
    return tickets
      .filter(ticket => ticket.userId === user.id)
      .filter(ticket => 
        (ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) || 
         ticket.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
         ticket.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
         ticket.sector.toLowerCase().includes(searchTerm.toLowerCase()) ||
         ticket.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (statusFilter === 'all' || ticket.status === statusFilter)
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [tickets, user, searchTerm, statusFilter]);


  if (ticketsLoading) {
    return (
      <div>
        <PageHeader title="Meus Chamados" actions={
          <Button asChild disabled>
            <Link href="/tickets/new"><PlusCircle className="mr-2 h-4 w-4" /> Novo Chamado</Link>
          </Button>
        } />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-60 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Meus Chamados"
        description={`Bem-vindo(a) de volta, ${user?.name}! Visualize e gerencie seus chamados de suporte.`}
        actions={
          <Button asChild>
            <Link href="/tickets/new">
              <PlusCircle className="mr-2 h-4 w-4" /> Novo Chamado
            </Link>
          </Button>
        }
      />

      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Pesquisar por assunto, motivo, empresa, setor ou número do chamado..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={(value: TicketStatus | 'all') => setStatusFilter(value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Status</SelectItem>
            <SelectItem value="open">Aberto</SelectItem>
            <SelectItem value="awaiting_response">Aguardando Resposta</SelectItem>
            <SelectItem value="resolved">Resolvido</SelectItem>
            <SelectItem value="closed">Fechado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {userTickets.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {userTickets.map(ticket => (
            <TicketListItem key={ticket.id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <Search className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-lg font-medium">Nenhum chamado encontrado</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchTerm || statusFilter !== 'all' ? 'Tente ajustar sua pesquisa ou filtro.' : 'Comece abrindo um novo chamado.'}
          </p>
          {!(searchTerm || statusFilter !== 'all') && (
            <Button asChild className="mt-6">
              <Link href="/tickets/new">
                <PlusCircle className="mr-2 h-4 w-4" /> Abrir Novo Chamado
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

