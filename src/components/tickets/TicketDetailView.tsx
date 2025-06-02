
"use client";

import type { Ticket, TicketUpdate, TicketAttachment, TicketStatus, TicketPriority, User } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/StatusBadge';
import { TicketUpdateForm } from './TicketUpdateForm';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, Download, Paperclip, UserCircle, Building, Briefcase, ShieldAlert, UserCheck, Users } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTickets } from '@/contexts/TicketContext';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Badge } from '../ui/badge';

interface TicketDetailViewProps {
  initialTicket: Ticket;
}

const statusDisplayNamesPt: Record<TicketStatus, string> = {
  open: "Aberto",
  awaiting_response: "Aguardando Resposta",
  resolved: "Resolvido",
  closed: "Fechado",
};

const priorityDisplayNamesPt: Record<TicketPriority, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  urgente: "Urgente",
};

const PriorityBadge = ({ priority }: { priority: TicketPriority }) => {
  const config: Record<TicketPriority, string> = {
    baixa: "bg-blue-500",
    media: "bg-yellow-500",
    alta: "bg-orange-500",
    urgente: "bg-red-600",
  };
  return (
    <Badge className={`${config[priority]} text-white`}>{priorityDisplayNamesPt[priority]}</Badge>
  );
};


const AttachmentItem = ({ attachment }: { attachment: TicketAttachment }) => (
  <div className="mt-2 p-2 border rounded-md flex items-center gap-2 bg-secondary/50 text-sm">
    <Paperclip className="h-4 w-4 text-muted-foreground" />
    <Link href={attachment.url} target="_blank" rel="noopener noreferrer" className="hover:underline truncate flex-grow" data-ai-hint="file document">
      {attachment.name}
    </Link>
    <span className="text-xs text-muted-foreground">({(attachment.size / 1024).toFixed(1)} KB)</span>
    <Button variant="ghost" size="icon" asChild>
      <Link href={attachment.url} download={attachment.name}>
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
            {update.userName} {isCurrentUserPost ? '(Você)' : ''}
            </p>
            <p className={`text-xs ${isCurrentUserPost ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
            {format(parseISO(update.createdAt), "d MMM yyyy 'às' HH:mm", { locale: ptBR })}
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
  const { user, users: allUsers } = useAuth();
  const { getTicketById, updateTicketStatus, updateTicketPriority, assignTicket } = useTickets();
  const { toast } = useToast();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUpdatingPriority, setIsUpdatingPriority] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  const ticket = getTicketById(initialTicket.id) || initialTicket;

  const isUserTicketCreator = user?.id === ticket.userId;
  const isAdmin = user?.isAdmin || false;

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (newStatus === ticket.status) return;
    setIsUpdatingStatus(true);
    try {
      await updateTicketStatus(ticket.id, newStatus);
      toast({
        title: "Status Atualizado",
        description: `Status do ticket alterado para ${statusDisplayNamesPt[newStatus]}.`,
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atualizar status. Por favor, tente novamente.",
        variant: "destructive",
      });
    }
    setIsUpdatingStatus(false);
  };

  const handlePriorityChange = async (newPriority: TicketPriority) => {
    if (newPriority === ticket.priority) return;
    setIsUpdatingPriority(true);
    try {
      await updateTicketPriority(ticket.id, newPriority);
      toast({
        title: "Prioridade Atualizada",
        description: `Prioridade do ticket alterada para ${priorityDisplayNamesPt[newPriority]}.`,
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atualizar prioridade. Por favor, tente novamente.",
        variant: "destructive",
      });
    }
    setIsUpdatingPriority(false);
  };

  const handleAssignTicket = async (assigneeId?: string) => {
    setIsAssigning(true);
    const assignee = allUsers.find(u => u.id === assigneeId);
    try {
      await assignTicket(ticket.id, assigneeId, assignee?.name);
      toast({
        title: "Ticket Delegado",
        description: assignee ? `Ticket delegado para ${assignee.name}.` : "Delegação do ticket removida.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao delegar ticket. Por favor, tente novamente.",
        variant: "destructive",
      });
    }
    setIsAssigning(false);
  };


  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-start">
              <div className="flex-grow">
                <CardTitle className="text-2xl font-headline break-words">{ticket.subject}</CardTitle>
                <CardDescription>Ticket #{ticket.ticketNumber}</CardDescription>
              </div>
              <div className="flex flex-row items-center gap-2 sm:flex-col sm:items-end sm:gap-2 flex-shrink-0 mt-2 sm:mt-0">
                <PriorityBadge priority={ticket.priority} />
                <StatusBadge status={ticket.status} className="transition-all duration-300" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-2">
                    <UserCircle className="h-4 w-4" />
                    <span>Aberto por: {ticket.userName} {isUserTicketCreator && !isAdmin ? '(Você)' : ''}</span>
                </div>
                <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" />
                    <span>{format(parseISO(ticket.createdAt), "d MMM yyyy 'às' HH:mm", { locale: ptBR })}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    <span>Empresa: {ticket.company}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    <span>Setor: {ticket.sector}</span>
                </div>
                {ticket.assignedToUserName && (
                  <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      <span>Delegado para: {ticket.assignedToUserName}</span>
                  </div>
                )}
            </div>
            <h3 className="text-md font-semibold mb-1 mt-4 text-foreground">Motivo do Chamado:</h3>
            <p className="text-base whitespace-pre-wrap">{ticket.reason}</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Histórico do Ticket</CardTitle>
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
            <CardTitle className="text-xl font-headline">Adicionar Atualização</CardTitle>
          </CardHeader>
          <CardContent>
            <TicketUpdateForm ticket={ticket} />
          </CardContent>
        </Card>
        
        {(isAdmin || isUserTicketCreator) && ( 
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-headline">Gerenciar Ticket</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-1">Alterar Status:</p>
                <Select 
                  value={ticket.status} 
                  onValueChange={(value: TicketStatus) => handleStatusChange(value)}
                  disabled={isUpdatingStatus || (!isAdmin && (ticket.status === 'closed' || ticket.status === 'resolved' && !['open', 'awaiting_response'].includes(ticket.status)))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open" disabled={!isAdmin && ticket.status !== 'awaiting_response' && ticket.status !== 'open'}>Aberto</SelectItem>
                    <SelectItem value="awaiting_response" disabled={!isAdmin && ticket.status !== 'open'}>Aguardando Resposta</SelectItem>
                    <SelectItem value="resolved">Resolvido</SelectItem>
                    <SelectItem value="closed">Fechado</SelectItem>
                  </SelectContent>
                </Select>
                {isUpdatingStatus && <p className="text-xs text-muted-foreground">Atualizando status...</p>}
              </div>

              {isAdmin && (
                <>
                  <div>
                    <p className="text-sm font-medium mb-1">Alterar Prioridade:</p>
                    <Select 
                      value={ticket.priority} 
                      onValueChange={(value: TicketPriority) => handlePriorityChange(value)}
                      disabled={isUpdatingPriority}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione a prioridade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="baixa">Baixa</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                        <SelectItem value="urgente">Urgente</SelectItem>
                      </SelectContent>
                    </Select>
                    {isUpdatingPriority && <p className="text-xs text-muted-foreground">Atualizando prioridade...</p>}
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-1">Delegar para:</p>
                    <Select
                      value={ticket.assignedToUserId || "unassigned"}
                      onValueChange={(value: string) => handleAssignTicket(value === "unassigned" ? undefined : value)}
                      disabled={isAssigning}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione um usuário" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">Ninguém (Não delegado)</SelectItem>
                        {allUsers.filter(u => u.id !== ticket.userId && !u.isSuspended).map(u => ( 
                          <SelectItem key={u.id} value={u.id}>{u.name} ({u.email})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isAssigning && <p className="text-xs text-muted-foreground">Delegando ticket...</p>}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

