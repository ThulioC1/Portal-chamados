
"use client";

import type { Ticket, TicketUpdate, TicketAttachment } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/StatusBadge';
import { TicketUpdateForm } from './TicketUpdateForm';
import { format, parseISO } from 'date-fns';
import { CalendarDays, Download, Paperclip, UserCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTickets, TicketProvider } from '@/contexts/TicketContext'; // Ensure TicketProvider wraps this if used standalone in storybook etc.
import type { TicketStatus } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

interface TicketDetailViewProps {
  initialTicket: Ticket;
}

const AttachmentItem = ({ attachment }: { attachment: TicketAttachment }) => (
  <div className="mt-2 p-2 border rounded-md flex items-center gap-2 bg-secondary/50 text-sm">
    <Paperclip className="h-4 w-4 text-muted-foreground" />
    <Link href={attachment.url} target="_blank" rel="noopener noreferrer" className="hover:underline truncate flex-grow" data-ai-hint="file document">
      {attachment.name}
    </Link>
    <span className="text-xs text-muted-foreground">({(attachment.size / 1024).toFixed(1)} KB)</span>
    <Button variant="ghost" size="icon" asChild>
      <Link href={attachment.url} target="_blank" download={attachment.name}>
        <Download className="h-4 w-4" />
      </Link>
    </Button>
  </div>
);

const TicketUpdateItem = ({ update, isUserTicketCreator }: { update: TicketUpdate, isUserTicketCreator: boolean}) => {
  const { user } = useAuth();
  const isCurrentUserPost = user?.id === update.userId;
  const getInitials = (name: string) => {
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    return initials;
  };

  return (
    <div className={`flex gap-3 ${isCurrentUserPost ? 'justify-end' : ''}`}>
      {!isCurrentUserPost && (
         <Avatar className="h-8 w-8">
          <AvatarImage src={`https://placehold.co/40x40.png?text=${getInitials(update.userName)}`} alt={update.userName} data-ai-hint="avatar person" />
          <AvatarFallback>{getInitials(update.userName)}</AvatarFallback>
        </Avatar>
      )}
      <div className={`max-w-[75%] p-3 rounded-lg ${isCurrentUserPost ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
        <div className="flex items-center justify-between mb-1">
            <p className={`text-xs font-semibold ${isCurrentUserPost ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
            {update.userName} {isCurrentUserPost ? '(You)' : ''}
            </p>
            <p className={`text-xs ${isCurrentUserPost ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
            {format(parseISO(update.createdAt), "MMM d, yyyy 'at' h:mm a")}
            </p>
        </div>
        <p className="text-sm whitespace-pre-wrap">{update.message}</p>
        {update.attachments && update.attachments.length > 0 && (
            <div className="mt-2 space-y-1">
            {update.attachments.map(att => <AttachmentItem key={att.id} attachment={att} />)}
            </div>
        )}
      </div>
      {isCurrentUserPost && (
         <Avatar className="h-8 w-8">
            <AvatarImage src={`https://placehold.co/40x40.png?text=${getInitials(update.userName)}`} alt={update.userName} data-ai-hint="avatar person" />
            <AvatarFallback>{getInitials(update.userName)}</AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};

export const TicketDetailView = ({ initialTicket }: TicketDetailViewProps) => {
  const { user } = useAuth();
  const { getTicketById, updateTicketStatus } = useTickets();
  const { toast } = useToast();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Use ticket from context to reflect live updates
  const ticket = getTicketById(initialTicket.id) || initialTicket;

  const isUserTicketCreator = user?.id === ticket.userId;

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (newStatus === ticket.status) return;
    setIsUpdatingStatus(true);
    try {
      await updateTicketStatus(ticket.id, newStatus);
      toast({
        title: "Status Updated",
        description: `Ticket status changed to ${newStatus.replace('_', ' ').toLowerCase()}.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status. Please try again.",
        variant: "destructive",
      });
    }
    setIsUpdatingStatus(false);
  };

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-2xl font-headline">{ticket.title}</CardTitle>
              <StatusBadge status={ticket.status} className="transition-all duration-300" />
            </div>
            <CardDescription>Ticket #{ticket.ticketNumber}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <UserCircle className="h-4 w-4" />
              <span>Opened by: {ticket.userName} {isUserTicketCreator ? '(You)' : ''}</span>
              <Separator orientation="vertical" className="h-4" />
              <CalendarDays className="h-4 w-4" />
              <span>{format(parseISO(ticket.createdAt), "MMM d, yyyy 'at' h:mm a")}</span>
            </div>
            <p className="text-base whitespace-pre-wrap">{ticket.description}</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Ticket History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {ticket.updates.map(update => (
              <TicketUpdateItem key={update.id} update={update} isUserTicketCreator={isUserTicketCreator} />
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-1 space-y-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Add Update</CardTitle>
          </CardHeader>
          <CardContent>
            <TicketUpdateForm ticket={ticket} />
          </CardContent>
        </Card>
        
        {/* For a real app, status updates might be restricted to agents/admins */}
        {/* For demo, allowing user to change status */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Manage Ticket</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm font-medium">Change Status:</p>
              <Select 
                value={ticket.status} 
                onValueChange={(value: TicketStatus) => handleStatusChange(value)}
                disabled={isUpdatingStatus}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="awaiting_response">Awaiting Response</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              {isUpdatingStatus && <p className="text-xs text-muted-foreground">Updating status...</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
