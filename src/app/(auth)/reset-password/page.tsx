
import React, { Suspense } from 'react';
import ResetPasswordForm from './reset-password-form';
import { Skeleton } from '@/components/ui/skeleton';

// Componente de fallback para o Suspense
const Loading = () => (
    <div className="space-y-6">
        <div className="space-y-2 text-center">
            <Skeleton className="h-7 w-48 mx-auto" />
            <Skeleton className="h-4 w-full max-w-sm mx-auto" />
        </div>
        <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-10 w-full" />
    </div>
);


export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
