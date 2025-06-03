
"use client";

import type { Ticket, TicketStatus, TicketUpdate, TicketAttachment, TicketPriority } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { initialTicketsData } from '@/lib/mock-data';
import { sendEmailAction } from '@/actions/send-email';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TicketContextType {
  tickets: Ticket[];
  getTicketById: (id: string) => Ticket | undefined;
  createTicket: (subject: string, reason: string, sector: string, company: string, attachments?: File[]) => Promise<Ticket>;
  addTicketUpdate: (ticketId: string, message: string, attachments?: File[]) => Promise<Ticket | undefined>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<Ticket | undefined>;
  updateTicketPriority: (ticketId: string, priority: TicketPriority) => Promise<Ticket | undefined>;
  assignTicket: (ticketId: string, assignedToUserId?: string, assignedToUserName?: string) => Promise<Ticket | undefined>;
  loading: boolean;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

const ADMIN_EMAIL = "ti@andrademarinholmf.com.br"; 
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

let ticketCounter = 1; 
const generateTicketNumber = () => `AMLMF-${String(ticketCounter++).padStart(5, '0')}`;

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

export const TicketProvider = ({ children }: { children: ReactNode }) => {
  const { user, users: allUsers } = useAuth(); 
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedTickets = localStorage.getItem('amlmfHelpdeskTickets');
    if (storedTickets) {
      const parsedTickets = JSON.parse(storedTickets) as Ticket[];
      setTickets(parsedTickets);
      const maxNum = parsedTickets.reduce((max: number, t: Ticket) => {
        const numStr = t.ticketNumber.replace('AMLMF-', '');
        const num = parseInt(numStr, 10);
        return !isNaN(num) && num > max ? num : max;
      }, 0);
      ticketCounter = maxNum + 1;
    } else {
      setTickets(initialTicketsData); 
      localStorage.setItem('amlmfHelpdeskTickets', JSON.stringify(initialTicketsData));
      let maxMockNum = 0;
      initialTicketsData.forEach(t => {
        const numStr = t.ticketNumber.replace('AMLMF-', '');
        const num = parseInt(numStr, 10);
        if (!isNaN(num) && num > maxMockNum) {
            maxMockNum = num;
        }
      });
      ticketCounter = maxMockNum + 1;
    }
    setLoading(false);
  }, []);
  
  useEffect(() => {
    if (tickets.length > 0 || !loading) { 
      localStorage.setItem('amlmfHelpdeskTickets', JSON.stringify(tickets));
    }
  }, [tickets, loading]);


  const getTicketById = (id: string) => {
    return tickets.find(ticket => ticket.id === id);
  };

  const processFilesToAttachments = async (files?: File[]): Promise<TicketAttachment[]> => {
    if (!files || files.length === 0) return [];
    return Promise.all(Array.from(files).map(async file => {
      return {
        id: crypto.randomUUID(),
        name: file.name,
        url: `https://placehold.co/100x100.png?text=${encodeURIComponent(file.name.substring(0,10))}`, 
        size: file.size,
        type: file.type,
      };
    }));
  };

  const createTicket = async (subject: string, reason: string, sector: string, company: string, files?: File[]): Promise<Ticket> => {
    if (!user) throw new Error("User not authenticated");

    const newAttachments = await processFilesToAttachments(files);

    const newTicket: Ticket = {
      id: crypto.randomUUID(),
      ticketNumber: generateTicketNumber(),
      subject,
      reason,
      sector,
      company,
      status: 'open',
      priority: 'media', 
      userId: user.id,
      userName: user.name, 
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      updates: [
        {
          id: crypto.randomUUID(),
          userId: user.id,
          userName: user.name,
          message: 'Ticket criado: ' + reason.substring(0, 100) + (reason.length > 100 ? '...' : ''),
          createdAt: new Date().toISOString(),
          attachments: newAttachments.length > 0 ? newAttachments : undefined,
        }
      ],
    };
    setTickets(prevTickets => [newTicket, ...prevTickets]);

    // Notify User
    sendEmailAction({
      to: user.email,
      subject: `Ticket #${newTicket.ticketNumber} Criado: ${newTicket.subject}`,
      html: `<h1>Ticket Criado</h1>
             <p>Olá ${user.name},</p>
             <p>Seu ticket <strong>#${newTicket.ticketNumber}: "${newTicket.subject}"</strong> foi criado com sucesso.</p>
             <p><strong>Empresa:</strong> ${newTicket.company}<br/>
                <strong>Setor:</strong> ${newTicket.sector}<br/>
                <strong>Motivo:</strong> ${newTicket.reason.substring(0,200)}${newTicket.reason.length > 200 ? '...' : ''}</p>
             <p>Você pode visualizá-lo e acompanhar as atualizações <a href="${APP_URL}/tickets/${newTicket.id}">aqui</a>.</p>
             <p>Atenciosamente,<br/>Central de Ajuda AMLMF</p>`,
    });

    // Notify Admin
    sendEmailAction({
      to: ADMIN_EMAIL,
      subject: `Novo Ticket #${newTicket.ticketNumber} de ${user.name}: ${newTicket.subject}`,
      html: `<h1>Novo Ticket Recebido</h1>
             <p>Um novo ticket foi aberto no sistema:</p>
             <ul>
               <li><strong>Número:</strong> ${newTicket.ticketNumber}</li>
               <li><strong>Assunto:</strong> ${newTicket.subject}</li>
               <li><strong>Solicitante:</strong> ${user.name} (${user.email})</li>
               <li><strong>Empresa:</strong> ${newTicket.company}</li>
               <li><strong>Setor:</strong> ${newTicket.sector}</li>
               <li><strong>Prioridade:</strong> ${priorityDisplayNamesPt[newTicket.priority]}</li>
               <li><strong>Status:</strong> ${statusDisplayNamesPt[newTicket.status]}</li>
               <li><strong>Motivo:</strong><br/>${newTicket.reason.replace(/\n/g, '<br/>')}</li>
             </ul>
             <p>Acesse o ticket <a href="${APP_URL}/tickets/${newTicket.id}">aqui</a>.</p>
             <p>Atenciosamente,<br/>Sistema Central de Ajuda AMLMF</p>`,
    });


    return newTicket;
  };

  const addTicketUpdate = async (ticketId: string, message: string, files?: File[]): Promise<Ticket | undefined> => {
    if (!user) throw new Error("User not authenticated");
    
    const newAttachments = await processFilesToAttachments(files);
    let updatedTicket: Ticket | undefined;
    let originalTicket: Ticket | undefined;

    setTickets(prevTickets =>
      prevTickets.map(ticket => {
        if (ticket.id === ticketId) {
          originalTicket = { ...ticket }; 
          const newUpdate: TicketUpdate = {
            id: crypto.randomUUID(),
            userId: user.id,
            userName: user.name,
            message,
            createdAt: new Date().toISOString(),
            attachments: newAttachments.length > 0 ? newAttachments : undefined,
          };
          
          let newStatus = ticket.status;
          if (user.isAdmin) { 
            if (ticket.status === 'open') newStatus = 'awaiting_response';
            // Admin can also set to 'resolved' or other states directly via status change,
            // so an update from admin might not always change status to 'awaiting_response' from user.
            // It could also be 'resolved' if admin is solving it.
            // For now, if admin updates an 'open' ticket, assume it becomes 'awaiting_response' from user.
            // If admin updates an 'awaiting_response' (from admin), it means user responded, so it could go to 'open' for admin
            // This logic can be refined.
          } else { 
             if (ticket.status === 'awaiting_response') { 
                newStatus = 'open'; 
             }
          }

          updatedTicket = {
            ...ticket,
            updates: [...ticket.updates, newUpdate],
            status: newStatus, 
            updatedAt: new Date().toISOString(),
          };
          return updatedTicket;
        }
        return ticket;
      })
    );

    if (updatedTicket && originalTicket) {
        const ticketCreator = allUsers.find(u => u.id === originalTicket!.userId);
        const ticketCreatorEmail = ticketCreator?.email || originalTicket!.userName;
        
        const emailSubject = `Nova Atualização no Ticket #${updatedTicket.ticketNumber}: ${updatedTicket.subject}`;
        const emailHtmlBody = `<h1>Atualização no Ticket</h1>
                           <p>O ticket <strong>#${updatedTicket.ticketNumber}: "${updatedTicket.subject}"</strong> foi atualizado por <strong>${user.name}</strong>.</p>
                           <p><strong>Nova Mensagem:</strong><br/>${message.replace(/\n/g, '<br/>')}</p>
                           ${newAttachments.length > 0 ? `<p><strong>Anexos:</strong> ${newAttachments.map(a => a.name).join(', ')}</p>` : ''}
                           <p>Status atual do ticket: ${statusDisplayNamesPt[updatedTicket.status]}</p>
                           <p>Acesse o ticket <a href="${APP_URL}/tickets/${updatedTicket.id}">aqui</a> para ver todas as atualizações.</p>
                           <p>Atenciosamente,<br/>Central de Ajuda AMLMF</p>`;

        const recipients = new Set<string>();
        if (originalTicket.userId !== user.id && ticketCreatorEmail) { // Notify creator if not the one updating
            recipients.add(ticketCreatorEmail);
        }
        if (!user.isAdmin && ADMIN_EMAIL) { // Notify admin if update is from a non-admin
            recipients.add(ADMIN_EMAIL);
        }
        if (updatedTicket.assignedToUserId && updatedTicket.assignedToUserId !== user.id) { // Notify assignee if not the one updating
            const assignee = allUsers.find(u => u.id === updatedTicket.assignedToUserId);
            if (assignee) recipients.add(assignee.email);
        }
        
        if (recipients.size > 0) {
            sendEmailAction({
                to: Array.from(recipients),
                subject: emailSubject,
                html: emailHtmlBody,
            });
        }
    }
    return updatedTicket;
  };

  const updateTicketStatus = async (ticketId: string, status: TicketStatus): Promise<Ticket | undefined> => {
    if (!user ) {
        throw new Error("User not authenticated");
    }
    
    let canUpdate = false;
    const ticketToUpdate = tickets.find(t => t.id === ticketId);

    if(ticketToUpdate){
        if(user.isAdmin){
            canUpdate = true;
        } else if(ticketToUpdate.userId === user.id){
            if ( (ticketToUpdate.status === 'awaiting_response' && (status === 'open' || status === 'resolved' || status === 'closed')) ||
                 (ticketToUpdate.status === 'open' && (status === 'resolved' || status === 'closed')) ||
                 (ticketToUpdate.status === 'resolved' && (status === 'open' || status === 'closed')) || 
                 (ticketToUpdate.status === 'closed' && status === 'open') 
            ){
                canUpdate = true;
            }
        }
    }

    if(!canUpdate){
        console.warn("Usuário não autorizado a alterar este status do ticket ou a transição de status é inválida.");
        return ticketToUpdate; 
    }

    let updatedTicketOuter: Ticket | undefined;
    let originalStatus: TicketStatus | undefined;
    setTickets(prevTickets =>
      prevTickets.map(ticket => {
        if (ticket.id === ticketId) {
          originalStatus = ticket.status;
          const updatedTicket = {
            ...ticket,
            status,
            updatedAt: new Date().toISOString(),
          };
          updatedTicketOuter = updatedTicket;
          return updatedTicket;
        }
        return ticket;
      })
    );

    if (updatedTicketOuter && originalStatus && originalStatus !== status) {
        const ticketCreator = allUsers.find(u => u.id === updatedTicketOuter!.userId);
        const ticketCreatorEmail = ticketCreator?.email || updatedTicketOuter!.userName;
        
        const emailSubject = `Status do Ticket #${updatedTicketOuter.ticketNumber} Alterado para ${statusDisplayNamesPt[status]}`;
        const emailHtmlBody = `<h1>Status do Ticket Alterado</h1>
                               <p>O status do ticket <strong>#${updatedTicketOuter.ticketNumber}: "${updatedTicketOuter.subject}"</strong> foi alterado de "${statusDisplayNamesPt[originalStatus]}" para "<strong>${statusDisplayNamesPt[status]}</strong>" por ${user?.name}.</p>
                               <p>Acesse o ticket <a href="${APP_URL}/tickets/${updatedTicketOuter.id}">aqui</a>.</p>
                               <p>Atenciosamente,<br/>Central de Ajuda AMLMF</p>`;
        
        const recipients = new Set<string>();
        if (updatedTicketOuter.userId !== user.id && ticketCreatorEmail) {
            recipients.add(ticketCreatorEmail);
        }
        if (user?.email !== ADMIN_EMAIL && ticketCreatorEmail !== ADMIN_EMAIL) { // Notify admin if change not by admin and ticket not admin's
             recipients.add(ADMIN_EMAIL);
        }
        if (updatedTicketOuter.assignedToUserId && updatedTicketOuter.assignedToUserId !== user.id) {
            const assignee = allUsers.find(u => u.id === updatedTicketOuter.assignedToUserId);
            if (assignee) recipients.add(assignee.email);
        }
         if (recipients.size > 0) {
            sendEmailAction({
                to: Array.from(recipients),
                subject: emailSubject,
                html: emailHtmlBody,
            });
        }
    }
    return updatedTicketOuter;
  };

  const updateTicketPriority = async (ticketId: string, priority: TicketPriority): Promise<Ticket | undefined> => {
    if (!user || !user.isAdmin) {
        console.warn("Apenas administradores podem alterar a prioridade.");
        return tickets.find(t => t.id === ticketId); 
    }
    let updatedTicketOuter: Ticket | undefined;
    let originalPriority: TicketPriority | undefined;

    setTickets(prevTickets =>
      prevTickets.map(ticket => {
        if (ticket.id === ticketId) {
          originalPriority = ticket.priority;
          updatedTicketOuter = { ...ticket, priority, updatedAt: new Date().toISOString() };
          return updatedTicketOuter;
        }
        return ticket;
      })
    );
     if (updatedTicketOuter && originalPriority && originalPriority !== priority) {
        const ticketCreator = allUsers.find(u => u.id === updatedTicketOuter!.userId);
        const ticketCreatorEmail = ticketCreator?.email || updatedTicketOuter!.userName;

        const emailSubject = `Prioridade do Ticket #${updatedTicketOuter.ticketNumber} Alterada para ${priorityDisplayNamesPt[priority]}`;
        const emailHtmlBody = `<h1>Prioridade do Ticket Alterada</h1>
                               <p>A prioridade do ticket <strong>#${updatedTicketOuter.ticketNumber}: "${updatedTicketOuter.subject}"</strong> foi alterada de "${priorityDisplayNamesPt[originalPriority]}" para "<strong>${priorityDisplayNamesPt[priority]}</strong>" por ${user.name}.</p>
                               <p>Acesse o ticket <a href="${APP_URL}/tickets/${updatedTicketOuter.id}">aqui</a>.</p>
                               <p>Atenciosamente,<br/>Central de Ajuda AMLMF</p>`;
        
        const recipients = new Set<string>();
        if (ticketCreatorEmail) recipients.add(ticketCreatorEmail); // Notify creator
        if (updatedTicketOuter.assignedToUserId) { // Notify assignee
            const assignee = allUsers.find(u => u.id === updatedTicketOuter.assignedToUserId);
            if (assignee) recipients.add(assignee.email);
        }
        
        if (recipients.size > 0) {
            sendEmailAction({
                to: Array.from(recipients),
                subject: emailSubject,
                html: emailHtmlBody,
            });
        }
    }
    return updatedTicketOuter;
  };

  const assignTicket = async (ticketId: string, assignedToUserId?: string, assignedToUserName?: string): Promise<Ticket | undefined> => {
    if (!user || !user.isAdmin) {
      console.warn("Apenas administradores podem delegar tickets.");
      return tickets.find(t => t.id === ticketId);
    }
    let updatedTicketOuter: Ticket | undefined;
    let previousAssigneeId: string | undefined;
    let previousAssigneeName: string | undefined;


    setTickets(prevTickets =>
      prevTickets.map(ticket => {
        if (ticket.id === ticketId) {
          previousAssigneeId = ticket.assignedToUserId;
          previousAssigneeName = ticket.assignedToUserName;
          updatedTicketOuter = { ...ticket, assignedToUserId, assignedToUserName, updatedAt: new Date().toISOString() };
          return updatedTicketOuter;
        }
        return ticket;
      })
    );

    if (updatedTicketOuter) {
      const ticketCreator = allUsers.find(u => u.id === updatedTicketOuter!.userId);
      const ticketCreatorEmail = ticketCreator?.email || updatedTicketOuter!.userName;

      // Notify new assignee
      if (assignedToUserId && assignedToUserName) { 
        const assignee = allUsers.find(u => u.id === assignedToUserId);
        if (assignee) {
            sendEmailAction({
                to: assignee.email,
                subject: `Você foi Atribuído ao Ticket #${updatedTicketOuter.ticketNumber}`,
                html: `<h1>Atribuição de Ticket</h1>
                       <p>Olá ${assignee.name},</p>
                       <p>Você foi atribuído ao ticket <strong>#${updatedTicketOuter.ticketNumber}: "${updatedTicketOuter.subject}"</strong> por ${user.name}.</p>
                       <p>Acesse o ticket <a href="${APP_URL}/tickets/${updatedTicketOuter.id}">aqui</a>.</p>
                       <p>Atenciosamente,<br/>Central de Ajuda AMLMF</p>`,
            });
        }
         // Notify creator about new assignment
        if (ticketCreatorEmail) {
            sendEmailAction({
                to: ticketCreatorEmail,
                subject: `Ticket #${updatedTicketOuter.ticketNumber} Delegado para ${assignedToUserName}`,
                html: `<h1>Ticket Delegado</h1>
                       <p>Olá ${ticketCreator?.name || updatedTicketOuter.userName},</p>
                       <p>O ticket <strong>#${updatedTicketOuter.ticketNumber}: "${updatedTicketOuter.subject}"</strong> foi delegado para <strong>${assignedToUserName}</strong> por ${user.name}.</p>
                       <p>Acesse o ticket <a href="${APP_URL}/tickets/${updatedTicketOuter.id}">aqui</a>.</p>
                       <p>Atenciosamente,<br/>Central de Ajuda AMLMF</p>`,
            });
        }
      } else { // Assignment removed
         if (ticketCreatorEmail) {
            sendEmailAction({
                to: ticketCreatorEmail,
                subject: `Delegação Removida do Ticket #${updatedTicketOuter.ticketNumber}`,
                html: `<h1>Delegação de Ticket Removida</h1>
                       <p>Olá ${ticketCreator?.name || updatedTicketOuter.userName},</p>
                       <p>A delegação do ticket <strong>#${updatedTicketOuter.ticketNumber}: "${updatedTicketOuter.subject}"</strong> foi removida por ${user.name}. O ticket não está mais atribuído a um técnico específico.</p>
                       <p>Acesse o ticket <a href="${APP_URL}/tickets/${updatedTicketOuter.id}">aqui</a>.</p>
                       <p>Atenciosamente,<br/>Central de Ajuda AMLMF</p>`,
            });
        }
      }

      // Notify previous assignee (if different from new one)
      if (previousAssigneeId && previousAssigneeId !== assignedToUserId) {
        const prevAssignee = allUsers.find(u => u.id === previousAssigneeId);
        if (prevAssignee) {
          sendEmailAction({
            to: prevAssignee.email,
            subject: `Você Não Está Mais Atribuído ao Ticket #${updatedTicketOuter.ticketNumber}`,
            html: `<h1>Atribuição de Ticket Removida</h1>
                   <p>Olá ${prevAssignee.name},</p>
                   <p>Você não está mais atribuído ao ticket <strong>#${updatedTicketOuter.ticketNumber}: "${updatedTicketOuter.subject}"</strong>.</p>
                   <p>Ele foi ${assignedToUserName ? `reatribuído para ${assignedToUserName}` : 'devolvido para a fila geral'}.</p>
                   <p>Atenciosamente,<br/>Central de Ajuda AMLMF</p>`,
          });
        }
      }
    }
    return updatedTicketOuter;
  };

  return (
    <TicketContext.Provider value={{ tickets, getTicketById, createTicket, addTicketUpdate, updateTicketStatus, updateTicketPriority, assignTicket, loading }}>
      {children}
    </TicketContext.Provider>
  );
};

export const useTickets = () => {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
};
