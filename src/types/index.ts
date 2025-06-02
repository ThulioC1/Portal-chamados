
export interface User {
  id: string;
  email: string;
  name: string;
  // For simplicity, password is not stored on User object in frontend
}

export interface TicketAttachment {
  id: string;
  name: string;
  url: string; // placeholder URL or data URL
  size: number; // in bytes
  type: string; // MIME type
}

export interface TicketUpdate {
  id: string;
  userId: string;
  userName: string;
  message: string;
  createdAt: string; // ISO date string
  attachments?: TicketAttachment[];
}

export type TicketStatus = 'open' | 'awaiting_response' | 'resolved' | 'closed';

export interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  status: TicketStatus;
  userId: string;
  userName: string;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
  updates: TicketUpdate[];
}
