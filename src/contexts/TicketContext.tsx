
"use client";

import type { Ticket, TicketStatus, TicketUpdate, TicketAttachment } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';

interface TicketContextType {
  tickets: Ticket[];
  getTicketById: (id: string) => Ticket | undefined;
  createTicket: (subject: string, reason: string, sector: string, company: string, attachments?: File[]) => Promise<Ticket>;
  addTicketUpdate: (ticketId: string, message: string, attachments?: File[]) => Promise<Ticket | undefined>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<Ticket | undefined>;
  loading: boolean;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

const ADMIN_EMAIL = "admin@example.com"; // Placeholder for admin email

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
    userId: 'user1',
    userName: 'Demo User',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updates: [
      { id: 'u2-1', userId: 'user1', userName: 'Demo User', message: 'Dúvida sobre cobrança.', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'u2-2', userId: 'supportTeam', userName: 'Equipe de Suporte', message: 'Estamos analisando sua dúvida e retornaremos em breve.', createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString() }
    ],
  },
];


export const TicketProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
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
      // In a real app, you would upload to a storage service and get a URL
      // For mock, we use a placeholder or data URL if small enough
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

    // Simulate email notification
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
          originalTicket = { ...ticket }; // Store original for email content
          const newUpdate: TicketUpdate = {
            id: crypto.randomUUID(),
            userId: user.id,
            userName: user.name,
            message,
            createdAt: new Date().toISOString(),
            attachments: newAttachments.length > 0 ? newAttachments : undefined,
          };
          updatedTicket = {
            ...ticket,
            updates: [...ticket.updates, newUpdate],
            // If user adds an update, and ticket was 'awaiting_response' (from support), it stays 'awaiting_response' (from support).
            // If support adds an update, it might change to 'awaiting_response' (from user) or 'resolved'. This logic is handled by status update.
            // For now, if user updates, we assume it's still their turn or they are adding info.
            // If the ticket was 'open', it implies it's the user's first substantial update or adding more info,
            // so it might become 'awaiting_response' from support.
            status: ticket.status === 'open' ? 'awaiting_response' : ticket.status,
            updatedAt: new Date().toISOString(),
          };
          return updatedTicket;
        }
        return ticket;
      })
    );

    if (updatedTicket && originalTicket) {
        const ticketCreatorEmail = MOCK_USERS.find(u => u.id === originalTicket!.userId)?.email || originalTicket!.userName; // Fallback if user detail not in MOCK_USERS
        // Simulate email notification for new update
        console.log(`%c[SIMULAÇÃO DE E-MAIL]%c Ticket Atualizado`, "color: blue; font-weight: bold;", "color: inherit;");
        console.log(`  Ticket #${updatedTicket.ticketNumber} "${updatedTicket.subject}" foi atualizado por ${user.name}.`);
        console.log(`  Nova mensagem: ${message.substring(0,50)}...`);
        
        // Notify ticket creator if update is not by them
        if (originalTicket.userId !== user.id) {
            console.log(`  Para Criador (${ticketCreatorEmail}): Nova atualização no ticket #${updatedTicket.ticketNumber}.`);
        }
        // Notify admin
        console.log(`  Para Admin (${ADMIN_EMAIL}): Nova atualização no ticket #${updatedTicket.ticketNumber} por ${user.name}.`);
    }
    return updatedTicket;
  };

  const updateTicketStatus = async (ticketId: string, status: TicketStatus): Promise<Ticket | undefined> => {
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
        const ticketCreatorEmail = MOCK_USERS.find(u => u.id === updatedTicketOuter!.userId)?.email || updatedTicketOuter!.userName;
        // Simulate email notification for status change
        console.log(`%c[SIMULAÇÃO DE E-MAIL]%c Status do Ticket Alterado`, "color: blue; font-weight: bold;", "color: inherit;");
        console.log(`  Ticket #${updatedTicketOuter.ticketNumber} "${updatedTicketOuter.subject}"`);
        console.log(`  Status alterado de "${originalStatus}" para "${status}".`);
        console.log(`  Para Criador (${ticketCreatorEmail}): O status do seu ticket #${updatedTicketOuter.ticketNumber} foi alterado para "${status}".`);
        console.log(`  Para Admin (${ADMIN_EMAIL}): O status do ticket #${updatedTicketOuter.ticketNumber} foi alterado para "${status}".`);
        
        if (status === 'closed') {
            console.log(`  Este ticket foi fechado.`);
        }
    }
    return updatedTicketOuter;
  };

  // Mock user data, used for finding email of ticket creator for notifications if not current user.
  // In a real app, this would come from your user database.
  const MOCK_USERS = [
    { id: 'user1', email: 'user@example.com', name: 'Demo User' },
    { id: 'user2', email: 'test@example.com', name: 'Test User' },
    // Add other users if they can create tickets and are part of initialTickets
  ];


  return (
    <TicketContext.Provider value={{ tickets, getTicketById, createTicket, addTicketUpdate, updateTicketStatus, loading }}>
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
