
import { PageHeader } from '@/components/PageHeader';
import { TicketForm } from '@/components/tickets/TicketForm';
import { Card, CardContent } from '@/components/ui/card';

export default function NewTicketPage() {
  return (
    <div>
      <PageHeader
        title="Abrir Novo Chamado de Suporte"
        description="Preencha os campos abaixo com o máximo de detalhes possível para que possamos ajudá-lo(a) de forma eficaz."
      />
      <Card className="shadow-lg">
        <CardContent className="p-6">
          <TicketForm />
        </CardContent>
      </Card>
    </div>
  );
}
