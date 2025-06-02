
"use client";

import type { Ticket, TicketStatus, TicketUpdate, TicketAttachment, TicketPriority, User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';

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

let ticketCounter = 1;
const generateTicketNumber = () => `AMLMF-${String(ticketCounter++).padStart(5, '0')}`;

const initialTickets: Ticket[] = [
  {
    id: '1',
    ticketNumber: generateTicketNumber(),
    subject: 'Não consigo fazer login no portal',
    reason: 'Não consigo fazer login no portal do cliente com minhas credenciais. Diz "Nome de usuário ou senha inválidos".',
    sector: 'TI Interno',
    company: 'Empresa X',
    status: 'open',
    priority: 'media',
    userId: 'user1',
    userName: 'Demo User',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), 
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updates: [
      { id: 'u1-1', userId: 'user1', userName: 'Demo User', message: 'Problema enviado.', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
    ],
  },
  {
    id: '2',
    ticketNumber: generateTicketNumber(),
    subject: 'Dúvida sobre fatura #INV00234',
    reason: 'Tenho uma pergunta sobre um item na minha última fatura. Por favor, esclareça a cobrança de "Plano de Suporte Estendido".',
    sector: 'Financeiro',
    company: 'Empresa Y',
    status: 'awaiting_response',
    priority: 'baixa',
    userId: 'user1',
    userName: 'Demo User',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updates: [
      { id: 'u2-1', userId: 'user1', userName: 'Demo User', message: 'Dúvida sobre cobrança.', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'u2-2', userId: 'admin1', userName: 'Admin AMLMF', message: 'Estamos analisando sua dúvida e retornaremos em breve.', createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString() }
    ],
  },
];


export const TicketProvider = ({ children }: { children: ReactNode }) => {
  const { user, users: allUsers } = useAuth(); // Obter todos os usuários do AuthContext
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedTickets = localStorage.getItem('amlmfHelpdeskTickets');
    if (storedTickets) {
      const parsedTickets = JSON.parse(storedTickets);
      setTickets(parsedTickets);
      const maxNum = parsedTickets.reduce((max: number, t: Ticket) => {
        const num = parseInt(t.ticketNumber.replace('AMLMF-', ''), 10);
        return num > max ? num : max;
      }, 0);
      ticketCounter = maxNum + 1;
    } else {
      setTickets(initialTickets); 
      localStorage.setItem('amlmfHelpdeskTickets', JSON.stringify(initialTickets));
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
      priority: 'media', // Prioridade padrão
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
        
        if (originalTicket.userId !== user.id) { // Notifica criador se não foi ele que atualizou
            console.log(`  Para Criador (${ticketCreatorEmail}): Nova atualização no ticket #${updatedTicket.ticketNumber}.`);
        }
        if (!user.isAdmin) { // Notifica admin se a atualização não for do admin
             console.log(`  Para Admin (${ADMIN_EMAIL}): Nova atualização no ticket #${updatedTicket.ticketNumber} por ${user.name}.`);
        }
        // Notifica o delegado se houver um e a atualização não for dele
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
    // Permite que o admin ou o criador do ticket altere o status sob certas condições.
    // O criador só pode mover para resolvido/fechado ou de volta para aberto/aguardando_resposta se for seu.
    let canUpdate = false;
    const ticketToUpdate = tickets.find(t => t.id === ticketId);

    if(ticketToUpdate){
        if(user.isAdmin){
            canUpdate = true;
        } else if(ticketToUpdate.userId === user.id){
            // Usuário pode reabrir seu ticket ou movê-lo para resolvido/fechado.
            if ( (ticketToUpdate.status === 'awaiting_response' && (status === 'open' || status === 'resolved' || status === 'closed')) ||
                 (ticketToUpdate.status === 'open' && (status === 'resolved' || status === 'closed')) ||
                 (ticketToUpdate.status === 'resolved' && (status === 'open' || status === 'closed')) || // pode reabrir ou fechar
                 (ticketToUpdate.status === 'closed' && status === 'open') // pode reabrir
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
        
        // Notifica criador se não foi ele que alterou
        if (updatedTicketOuter.userId !== user.id) {
            console.log(`  Para Criador (${ticketCreatorEmail}): O status do seu ticket #${updatedTicketOuter.ticketNumber} foi alterado para "${status}".`);
        }
        
        // Notifica admin se a mudança não for dele e o ticket não for dele
        if (user?.email !== ADMIN_EMAIL && updatedTicketOuter.userId !== ADMIN_EMAIL) { 
            console.log(`  Para Admin (${ADMIN_EMAIL}): O status do ticket #${updatedTicketOuter.ticketNumber} (criado por ${ticketCreatorEmail}) foi alterado para "${status}" por ${user?.name}.`);
        }

        // Notifica o delegado se houver um e a alteração não for dele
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
        
        // Notificar criador do ticket sobre a mudança de prioridade
        console.log(`  Para Criador (${ticketCreatorEmail}): A prioridade do seu ticket #${updatedTicketOuter.ticketNumber} foi alterada para "${priority}".`);

        // Notificar o delegado se houver um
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
      
      if (assignedToUserId && assignedToUserName) { // Se foi atribuído a alguém
        const assignee = allUsers.find(u => u.id === assignedToUserId);
        console.log(`  Ticket #${updatedTicketOuter.ticketNumber} delegado para "${assignedToUserName}" por ${user.name}.`);
        if (assignee) {
             console.log(`  Para Novo Delegado (${assignee.email}): Você foi atribuído ao ticket #${updatedTicketOuter.ticketNumber}.`);
        }
        // Notificar criador do ticket sobre a nova delegação
        console.log(`  Para Criador (${ticketCreatorEmail}): Seu ticket #${updatedTicketOuter.ticketNumber} foi delegado para ${assignedToUserName}.`);

      } else { // Se a delegação foi removida
        console.log(`  Ticket #${updatedTicketOuter.ticketNumber} teve sua delegação removida por ${user.name}.`);
        // Notificar criador do ticket sobre a remoção da delegação
        console.log(`  Para Criador (${ticketCreatorEmail}): A delegação do seu ticket #${updatedTicketOuter.ticketNumber} foi removida.`);
      }

      // Se havia um delegado anterior diferente do novo (ou se o novo é ninguém), notificar o anterior.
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


    