
import { PageHeader } from '@/components/PageHeader';
import { TicketForm } from '@/components/tickets/TicketForm';
import { Card, CardContent } from '@/components/ui/card';

export default function NewTicketPage() {
  return (
    <div>
      <PageHeader
        title="Create New Support Ticket"
        description="Please provide as much detail as possible so we can assist you effectively."
      />
      <Card className="shadow-lg">
        <CardContent className="p-6">
          <TicketForm />
        </CardContent>
      </Card>
    </div>
  );
}
