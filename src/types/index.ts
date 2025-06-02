
export interface User {
  id: string;
  email: string;
  name: string;
  isAdmin?: boolean; // Adicionado para identificar administradores
  isSuspended?: boolean; // Adicionado para futura funcionalidade de suspensão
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
export type TicketPriority = 'baixa' | 'media' | 'alta' | 'urgente'; // Adicionado tipo para prioridade

export interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string; 
  reason: string; 
  sector: string;
  company: string;
  status: TicketStatus;
  priority: TicketPriority; // Adicionado campo de prioridade
  userId: string; // ID do usuário que criou o ticket
  userName: string; 
  assignedToUserId?: string; // ID do usuário para quem o ticket foi delegado
  assignedToUserName?: string; // Nome do usuário para quem o ticket foi delegado
  createdAt: string; 
  updatedAt: string; 
  updates: TicketUpdate[];
}
