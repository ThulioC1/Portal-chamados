
export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
  isAdmin?: boolean; 
  isSuspended?: boolean; 
  resetPasswordToken?: string;
  resetPasswordExpires?: number;
}

export interface TicketAttachment {
  id: string;
  name: string;
  url: string; 
  size: number; 
  type: string; 
}

export interface TicketUpdate {
  id: string;
  userId: string;
  userName: string;
  message: string;
  createdAt: string; 
  attachments?: TicketAttachment[];
}

export type TicketStatus = 'open' | 'awaiting_response' | 'resolved' | 'closed';
export type TicketPriority = 'baixa' | 'media' | 'alta' | 'urgente'; 

export interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string; 
  reason: string; 
  sector: string;
  company: string;
  status: TicketStatus;
  priority: TicketPriority; 
  userId: string; 
  userName: string; 
  assignedToUserId?: string; 
  assignedToUserName?: string; 
  createdAt: string; 
  updatedAt: string; 
  updates: TicketUpdate[];
}
