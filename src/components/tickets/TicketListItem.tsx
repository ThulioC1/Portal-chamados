
import type { Ticket } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, CalendarDays, MessageSquare, Building, Briefcase } from 'lucide-react'; // Added Building, Briefcase
import { StatusBadge } from '@/components/StatusBadge';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TicketListItemProps {
  ticket: Ticket;
}

export const TicketListItem = ({ ticket }: TicketListItemProps) => {
  return (
    <Card className="transition-all hover:shadow-lg flex flex-col h-full">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-headline hover:text-primary transition-colors">
            <Link href={`/tickets/${ticket.id}`}>
              {ticket.subject}
            </Link>
          </CardTitle>
          <StatusBadge status={ticket.status} />
        </div>
        <CardDescription>Ticket #{ticket.ticketNumber}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
          {ticket.reason}
        </p>
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex items-center gap-1.5">
            <Building className="h-3.5 w-3.5" />
            <span>Empresa: {ticket.company}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5" />
            <span>Setor: {ticket.sector}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center text-xs text-muted-foreground border-t pt-4 mt-auto">
        <div className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Aberto em: {format(parseISO(ticket.createdAt), "d MMM yyyy", { locale: ptBR })}</span>
        </div>
        <div className="flex items-center gap-2">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{ticket.updates.length} atualizaçã{ticket.updates.length === 1 ? 'o' : 'ões'}</span>
        </div>
        <Button variant="ghost" size="sm" asChild className="text-primary hover:text-primary -mr-2">
          <Link href={`/tickets/${ticket.id}`}>
            Ver Detalhes <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};
