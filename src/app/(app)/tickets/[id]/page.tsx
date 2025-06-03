
// This file is now a Server Component

import TicketDetailClientPage from './ticket-detail-client-page';
import { initialTicketsData } from '@/lib/mock-data';

// Required for `output: 'export'` with dynamic routes
export async function generateStaticParams() {
  // Pre-render paths for initial mock tickets
  // Tickets created client-side will still work via client-side routing
  return initialTicketsData.map(ticket => ({
    id: ticket.id,
  }));
}

// The page component itself in App Router for dynamic routes receives params as props.
// We don't strictly need to pass params.id to TicketDetailClientPage
// as it uses useParams() internally, which will work for statically exported pages.
export default function TicketDetailPage() {
  // This Server Component simply renders the Client Component.
  // The client component will use `useParams` to get the `id`.
  return <TicketDetailClientPage />;
}
