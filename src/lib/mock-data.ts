
import type { Ticket } from '@/types';

// Counter for generating ticket numbers for mock data
let ticketCounterForMock = 0; 
const generateMockTicketNumber = () => `AMLMF-${String(++ticketCounterForMock).padStart(5, '0')}`;

export const initialTicketsData: Ticket[] = [
  {
    id: '1',
    ticketNumber: generateMockTicketNumber(), // AMLMF-00001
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
    ticketNumber: generateMockTicketNumber(), // AMLMF-00002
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
