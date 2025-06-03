
"use client";

import type { Ticket, TicketStatus, TicketUpdate, TicketAttachment, TicketPriority, User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { initialTicketsData } from '@/lib/mock-data';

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

let ticketCounter = 1; // Initialized properly in useEffect
const generateTicketNumber = () => `AMLMF-${String(ticketCounter++).padStart(5, '0')}`;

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

    console.log(`%c[SIMULAÇÃO DE E-MAIL]%c Ticket Criado`, "color: blue; font-weight: bold;", "color: inherit;");
    console.log(`  Para Usuário (${user.email}): Novo ticket #${newTicket.ticketNumber} "${newTicket.subject}" foi aberto.`);
    console.log(`  Para Admin (${ADMIN_EMAIL}): Novo ticket #${newTicket.ticketNumber} "${newTicket.subject}" aberto por ${user.name} (${user.email}).`);
    console.log(`  Detalhes: Empresa: ${newTicket.company}, Setor: ${newTicket.sector}, Motivo: ${newTicket.reason.substring(0,50)}...`);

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
            if (ticket.status === 'open' || ticket.status === 'awaiting_response') {
              // Mantém ou muda para 'awaiting_response' (do usuário) ou 'resolved'
            }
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
        
        console.log(`%c[SIMULAÇÃO DE E-MAIL]%c Ticket Atualizado`, "color: blue; font-weight: bold;", "color: inherit;");
        console.log(`  Ticket #${updatedTicket.ticketNumber} "${updatedTicket.subject}" foi atualizado por ${user.name}.`);
        console.log(`  Nova mensagem: ${message.substring(0,50)}...`);
        
        if (originalTicket.userId !== user.id) { 
            console.log(`  Para Criador (${ticketCreatorEmail}): Nova atualização no ticket #${updatedTicket.ticketNumber}.`);
        }
        if (!user.isAdmin) { 
             console.log(`  Para Admin (${ADMIN_EMAIL}): Nova atualização no ticket #${updatedTicket.ticketNumber} por ${user.name}.`);
        }
        
        if (updatedTicket.assignedToUserId && updatedTicket.assignedToUserId !== user.id) {
            const assignee = allUsers.find(u => u.id === updatedTicket.assignedToUserId);
            if (assignee) {
                console.log(`  Para Delegado (${assignee.email}): Nova atualização no ticket #${updatedTicket.ticketNumber} ao qual você está atribuído.`);
            }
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
        
        console.log(`%c[SIMULAÇÃO DE E-MAIL]%c Status do Ticket Alterado`, "color: blue; font-weight: bold;", "color: inherit;");
        console.log(`  Ticket #${updatedTicketOuter.ticketNumber} "${updatedTicketOuter.subject}"`);
        console.log(`  Status alterado de "${originalStatus}" para "${status}" por ${user?.name}.`);
        
        
        if (updatedTicketOuter.userId !== user.id) {
            console.log(`  Para Criador (${ticketCreatorEmail}): O status do seu ticket #${updatedTicketOuter.ticketNumber} foi alterado para "${status}".`);
        }
        
        
        if (user?.email !== ADMIN_EMAIL && updatedTicketOuter.userId !== ADMIN_EMAIL) { 
            console.log(`  Para Admin (${ADMIN_EMAIL}): O status do ticket #${updatedTicketOuter.ticketNumber} (criado por ${ticketCreatorEmail}) foi alterado para "${status}" por ${user?.name}.`);
        }

        
        if (updatedTicketOuter.assignedToUserId && updatedTicketOuter.assignedToUserId !== user.id) {
            const assignee = allUsers.find(u => u.id === updatedTicketOuter.assignedToUserId);
            if (assignee) {
                console.log(`  Para Delegado (${assignee.email}): O status do ticket #${updatedTicketOuter.ticketNumber} ao qual você está atribuído foi alterado para "${status}".`);
            }
        }
        
        if (status === 'closed') {
            console.log(`  Este ticket foi fechado.`);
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

        console.log(`%c[SIMULAÇÃO DE E-MAIL]%c Prioridade do Ticket Alterada`, "color: orange; font-weight: bold;", "color: inherit;");
        console.log(`  Ticket #${updatedTicketOuter.ticketNumber} prioridade alterada de "${originalPriority}" para "${priority}" por ${user.name}.`);
        
        
        console.log(`  Para Criador (${ticketCreatorEmail}): A prioridade do seu ticket #${updatedTicketOuter.ticketNumber} foi alterada para "${priority}".`);

        
        if (updatedTicketOuter.assignedToUserId) {
            const assignee = allUsers.find(u => u.id === updatedTicketOuter.assignedToUserId);
            if (assignee) {
                console.log(`  Para Delegado (${assignee.email}): A prioridade do ticket #${updatedTicketOuter.ticketNumber} ao qual você está atribuído foi alterada para "${priority}".`);
            }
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

    setTickets(prevTickets =>
      prevTickets.map(ticket => {
        if (ticket.id === ticketId) {
          previousAssigneeId = ticket.assignedToUserId;
          updatedTicketOuter = { ...ticket, assignedToUserId, assignedToUserName, updatedAt: new Date().toISOString() };
          return updatedTicketOuter;
        }
        return ticket;
      })
    );

    if (updatedTicketOuter) {
      const ticketCreator = allUsers.find(u => u.id === updatedTicketOuter!.userId);
      const ticketCreatorEmail = ticketCreator?.email || updatedTicketOuter!.userName;

      console.log(`%c[SIMULAÇÃO DE E-MAIL]%c Ticket Delegado/Reatribuído`, "color: purple; font-weight: bold;", "color: inherit;");
      
      if (assignedToUserId && assignedToUserName) { 
        const assignee = allUsers.find(u => u.id === assignedToUserId);
        console.log(`  Ticket #${updatedTicketOuter.ticketNumber} delegado para "${assignedToUserName}" por ${user.name}.`);
        if (assignee) {
             console.log(`  Para Novo Delegado (${assignee.email}): Você foi atribuído ao ticket #${updatedTicketOuter.ticketNumber}.`);
        }
        
        console.log(`  Para Criador (${ticketCreatorEmail}): Seu ticket #${updatedTicketOuter.ticketNumber} foi delegado para ${assignedToUserName}.`);

      } else { 
        console.log(`  Ticket #${updatedTicketOuter.ticketNumber} teve sua delegação removida por ${user.name}.`);
        
        console.log(`  Para Criador (${ticketCreatorEmail}): A delegação do seu ticket #${updatedTicketOuter.ticketNumber} foi removida.`);
      }

      
      if (previousAssigneeId && previousAssigneeId !== assignedToUserId) {
        const prevAssignee = allUsers.find(u => u.id === previousAssigneeId);
        if (prevAssignee) {
          console.log(`  Para Antigo Delegado (${prevAssignee.email}): Você não está mais atribuído ao ticket #${updatedTicketOuter.ticketNumber}.`);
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
