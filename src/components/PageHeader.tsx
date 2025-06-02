
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  actions?: ReactNode;
  description?: string;
}

export const PageHeader = ({ title, actions, description }: PageHeaderProps) => {
  return (
    <div className="mb-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-grow">
          <h1 className="text-3xl font-headline font-bold tracking-tight text-foreground">{title}</h1>
          {description && <p className="mt-1 text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex-shrink-0 w-full sm:w-auto">{actions}</div>}
      </div>
    </div>
  );
};
