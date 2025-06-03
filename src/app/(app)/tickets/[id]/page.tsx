// This file can now be simpler as generateStaticParams is not strictly required for SSR/dynamic rendering.
// It will act as a Server Component by default and render the Client Component.

import TicketDetailClientPage from './ticket-detail-client-page';
// A importação de initialTicketsData não é mais necessária aqui para generateStaticParams
// import { initialTicketsData } from '@/lib/mock-data';

// generateStaticParams não é mais necessário se não estivermos fazendo uma exportação estrita
// export async function generateStaticParams() {
// return initialTicketsData.map(ticket => ({
// id: ticket.id,
//   }));
// }

// A página recebe `params` como props no App Router para rotas dinâmicas.
export default function TicketDetailPage({ params }: { params: { id: string } }) {
  // O TicketDetailClientPage usará useParams() internamente,
  // mas passar params explicitamente também é uma opção.
  // No entanto, para manter a simplicidade e consistência com o uso de useParams
  // no TicketDetailClientPage, podemos apenas renderizá-lo.
  return <TicketDetailClientPage />;
}
