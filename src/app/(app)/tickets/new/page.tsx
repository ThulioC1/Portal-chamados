
import { PageHeader } from '@/components/PageHeader';
import { TicketForm } from '@/components/tickets/TicketForm';
import { Card, CardContent } from '@/components/ui/card';

export default function NewTicketPage() {
  return (
    <div>
      <PageHeader
        title="Criar Novo Ticket de Suporte"
        description="Forneça o máximo de detalhes possível para que possamos ajudá-lo(a) de forma eficaz."
      />
      <Card className="shadow-lg">
        <CardContent className="p-6">
          <TicketForm />
        </CardContent>
      </Card>
    </div>
  );
}
