
import type { Ticket } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, CalendarDays, MessageSquare } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { format, parseISO } from 'date-fns';

interface TicketListItemProps {
  ticket: Ticket;
}

export const TicketListItem = ({ ticket }: TicketListItemProps) => {
  return (
    <Card className="transition-all hover:shadow-lg">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-headline hover:text-primary transition-colors">
            <Link href={`/tickets/${ticket.id}`}>
              {ticket.title}
            </Link>
          </CardTitle>
          <StatusBadge status={ticket.status} />
        </div>
        <CardDescription>Ticket #{ticket.ticketNumber}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {ticket.description}
        </p>
      </CardContent>
      <CardFooter className="flex justify-between items-center text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Opened: {format(parseISO(ticket.createdAt), "MMM d, yyyy")}</span>
        </div>
        <div className="flex items-center gap-2">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{ticket.updates.length} update{ticket.updates.length === 1 ? '' : 's'}</span>
        </div>
        <Button variant="ghost" size="sm" asChild className="text-primary hover:text-primary">
          <Link href={`/tickets/${ticket.id}`}>
            View Details <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};
