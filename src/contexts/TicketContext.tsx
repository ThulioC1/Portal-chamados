
"use client";

import type { Ticket, TicketStatus, TicketUpdate, TicketAttachment } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';

interface TicketContextType {
  tickets: Ticket[];
  getTicketById: (id: string) => Ticket | undefined;
  createTicket: (title: string, description: string, attachments?: File[]) => Promise<Ticket>;
  addTicketUpdate: (ticketId: string, message: string, attachments?: File[]) => Promise<Ticket | undefined>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<Ticket | undefined>;
  loading: boolean;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

let ticketCounter = 1;
const generateTicketNumber = () => `CH-${String(ticketCounter++).padStart(5, '0')}`;

const initialTickets: Ticket[] = [
  {
    id: '1',
    ticketNumber: generateTicketNumber(),
    title: 'Cannot login to portal',
    description: 'I am unable to login to the customer portal with my credentials. It says "Invalid username or password".',
    status: 'open',
    userId: 'user1',
    userName: 'Demo User',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updates: [
      { id: 'u1-1', userId: 'user1', userName: 'Demo User', message: 'Issue submitted.', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
    ],
  },
  {
    id: '2',
    ticketNumber: generateTicketNumber(),
    title: 'Billing query for invoice #INV00234',
    description: 'I have a question regarding an item on my last invoice. Please clarify the charge for "Extended Support Plan".',
    status: 'awaiting_response',
    userId: 'user1',
    userName: 'Demo User',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updates: [
      { id: 'u2-1', userId: 'user1', userName: 'Demo User', message: 'Query about billing.', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'u2-2', userId: 'supportTeam', userName: 'Support Team', message: 'We are looking into your query and will get back to you shortly.', createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString() }
    ],
  },
];


export const TicketProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedTickets = localStorage.getItem('callistoTickets');
    if (storedTickets) {
      const parsedTickets = JSON.parse(storedTickets);
      setTickets(parsedTickets);
      // Update ticketCounter based on existing tickets
      const maxNum = parsedTickets.reduce((max: number, t: Ticket) => {
        const num = parseInt(t.ticketNumber.replace('CH-', ''), 10);
        return num > max ? num : max;
      }, 0);
      ticketCounter = maxNum + 1;
    } else {
      setTickets(initialTickets); // Initialize with mock data if nothing in local storage
      localStorage.setItem('callistoTickets', JSON.stringify(initialTickets));
    }
    setLoading(false);
  }, []);
  
  useEffect(() => {
    if (tickets.length > 0 || !loading) { // Avoid overwriting initial load with empty array if tickets are being loaded
      localStorage.setItem('callistoTickets', JSON.stringify(tickets));
    }
  }, [tickets, loading]);


  const getTicketById = (id: string) => {
    return tickets.find(ticket => ticket.id === id);
  };

  const processFilesToAttachments = async (files?: File[]): Promise<TicketAttachment[]> => {
    if (!files || files.length === 0) return [];
    return Promise.all(Array.from(files).map(async file => {
      // In a real app, upload to cloud storage and get URL
      // For mock, use a placeholder or data URL (data URL can be large)
      return {
        id: crypto.randomUUID(),
        name: file.name,
        url: `https://placehold.co/100x100.png?text=${encodeURIComponent(file.name.substring(0,10))}`, // Mock URL
        size: file.size,
        type: file.type,
      };
    }));
  };

  const createTicket = async (title: string, description: string, files?: File[]): Promise<Ticket> => {
    if (!user) throw new Error("User not authenticated");

    const newAttachments = await processFilesToAttachments(files);

    const newTicket: Ticket = {
      id: crypto.randomUUID(),
      ticketNumber: generateTicketNumber(),
      title,
      description,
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
          message: 'Ticket created: ' + description,
          createdAt: new Date().toISOString(),
          attachments: newAttachments.length > 0 ? newAttachments : undefined,
        }
      ],
    };
    setTickets(prevTickets => [newTicket, ...prevTickets]);
    // Mock email notification
    console.log(`Mock email sent for ticket ${newTicket.ticketNumber}`);
    // In a real app: await sendTicketCreationEmail(newTicket);
    return newTicket;
  };

  const addTicketUpdate = async (ticketId: string, message: string, files?: File[]): Promise<Ticket | undefined> => {
    if (!user) throw new Error("User not authenticated");
    
    const newAttachments = await processFilesToAttachments(files);

    let updatedTicket: Ticket | undefined;
    setTickets(prevTickets =>
      prevTickets.map(ticket => {
        if (ticket.id === ticketId) {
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
            status: ticket.status === 'resolved' || ticket.status === 'closed' ? ticket.status : 'awaiting_response', // Or logic for agent vs user update
            updatedAt: new Date().toISOString(),
          };
          return updatedTicket;
        }
        return ticket;
      })
    );
    return updatedTicket;
  };

  const updateTicketStatus = async (ticketId: string, status: TicketStatus): Promise<Ticket | undefined> => {
    let updatedTicketOuter: Ticket | undefined;
    setTickets(prevTickets =>
      prevTickets.map(ticket => {
        if (ticket.id === ticketId) {
          const updatedTicket = {
            ...ticket,
            status,
            updatedAt: new Date().toISOString(),
          };
          // Add a system update message for status change if desired
          // const statusUpdate: TicketUpdate = { ... }
          // updatedTicket.updates.push(statusUpdate);
          updatedTicketOuter = updatedTicket;
          return updatedTicket;
        }
        return ticket;
      })
    );
    return updatedTicketOuter;
  };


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

