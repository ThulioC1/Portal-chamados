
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
  {
    id: 'ad9079e3-c129-4c0d-9f28-6fb2f82d7988',
    ticketNumber: generateMockTicketNumber(), // This will become AMLMF-00003
    subject: 'Erro Inesperado no Sistema de Faturamento',
    reason: 'Ao tentar gerar um relatório de faturamento consolidado, o sistema apresentou um erro crítico e fechou. Detalhes do erro: "NullPointerException at com.example.BillingModule.generateReport". Isso está impedindo o fechamento mensal.',
    sector: 'Financeiro',
    company: 'Consultoria Global',
    status: 'open',
    priority: 'alta',
    userId: 'user2', // Or any appropriate existing or new mock user ID
    userName: 'Test User', // Ensure this matches a user or is a generic name
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updates: [
      {
        id: 'u3-1',
        userId: 'user2',
        userName: 'Test User',
        message: 'Relatando erro crítico no sistema de faturamento.',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'u3-2',
        userId: 'admin1', // Assuming admin1 is 'Admin AMLMF'
        userName: 'Admin AMLMF',
        message: 'Recebemos o chamado. Nossa equipe técnica já está investigando a causa raiz. Prioridade alta definida.',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ],
  }
];
