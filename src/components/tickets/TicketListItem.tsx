
import type { Ticket, TicketPriority } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, CalendarDays, MessageSquare, Building, Briefcase, UserCircle, UserCheck, ShieldAlert } from 'lucide-react'; 
import { StatusBadge } from '@/components/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TicketListItemProps {
  ticket: Ticket;
  isAdminView?: boolean; // Adicionado para diferenciar a visualização
}

const priorityDisplayNamesPt: Record<TicketPriority, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  urgente: "Urgente",
};

const PriorityBadgeSmall = ({ priority }: { priority: TicketPriority }) => {
  const config: Record<TicketPriority, string> = {
    baixa: "bg-blue-500",
    media: "bg-yellow-500",
    alta: "bg-orange-500",
    urgente: "bg-red-600",
  };
  return (
    <Badge variant="secondary" className={`${config[priority]} text-white text-xs px-1.5 py-0.5`}>{priorityDisplayNamesPt[priority]}</Badge>
  );
};

export const TicketListItem = ({ ticket, isAdminView = false }: TicketListItemProps) => {
  return (
    <Card className="transition-all hover:shadow-lg flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-base font-headline hover:text-primary transition-colors">
            <Link href={`/tickets/${ticket.id}`}>
              {ticket.subject}
            </Link>
          </CardTitle>
          <div className="flex flex-col items-end gap-1">
            <StatusBadge status={ticket.status} className="text-xs px-1.5 py-0.5" />
            <PriorityBadgeSmall priority={ticket.priority} />
          </div>
        </div>
        <CardDescription className="text-xs">Ticket #{ticket.ticketNumber}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow text-sm space-y-2 pt-0 pb-3">
        <p className="text-muted-foreground line-clamp-2">
          {ticket.reason}
        </p>
        <div className="text-xs text-muted-foreground space-y-1">
          {isAdminView && (
            <div className="flex items-center gap-1.5">
              <UserCircle className="h-3.5 w-3.5" />
              <span>Criado por: {ticket.userName}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Building className="h-3.5 w-3.5" />
            <span>Empresa: {ticket.company}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5" />
            <span>Setor: {ticket.sector}</span>
          </div>
          {ticket.assignedToUserName && (
            <div className="flex items-center gap-1.5 text-primary font-medium">
              <UserCheck className="h-3.5 w-3.5" />
              <span>Delegado para: {ticket.assignedToUserName}</span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center text-xs text-muted-foreground border-t pt-3 mt-auto">
        <div className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{format(parseISO(ticket.createdAt), "dd/MM/yy", { locale: ptBR })}</span>
        </div>
        <div className="flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{ticket.updates.length}</span>
        </div>
        <Button variant="ghost" size="sm" asChild className="text-primary hover:text-primary -mr-2 text-xs h-auto py-1 px-2">
          <Link href={`/tickets/${ticket.id}`}>
            Detalhes <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};
