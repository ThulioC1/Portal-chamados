
import type { TicketStatus } from '@/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: TicketStatus;
  className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const statusConfig: Record<TicketStatus, { label: string; className: string }> = {
    open: { label: 'Aberto', className: 'bg-blue-500 hover:bg-blue-600' },
    awaiting_response: { label: 'Aguardando Resposta', className: 'bg-yellow-500 hover:bg-yellow-600' },
    resolved: { label: 'Resolvido', className: 'bg-green-500 hover:bg-green-600' },
    closed: { label: 'Fechado', className: 'bg-gray-500 hover:bg-gray-600' },
  };

  const config = statusConfig[status];

  return (
    <Badge variant="secondary" className={cn(config.className, 'text-white transition-colors', className)}>
      {config.label}
    </Badge>
  );
};
