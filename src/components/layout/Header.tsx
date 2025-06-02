
"use client";

import Logo from '@/components/Logo';
import { UserNav } from './UserNav';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export const Header = () => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Logo />
        <nav className="ml-auto flex items-center space-x-4">
          {user && (
            <>
              <Button asChild>
                <Link href="/tickets/new">
                  <PlusCircle className="mr-2 h-4 w-4" /> Novo Chamado
                </Link>
              </Button>
              <UserNav />
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
