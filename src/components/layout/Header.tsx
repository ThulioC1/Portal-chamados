
"use client";

import Logo from '@/components/Logo';
import { UserNav } from './UserNav';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, LayoutDashboard, Users } from 'lucide-react'; 
import { useAuth } from '@/contexts/AuthContext';

export const Header = () => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center">
        <Logo />
        <nav className="ml-auto flex items-center space-x-2 sm:space-x-4">
          {user && (
            <>
              {user.isAdmin && (
                <>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/admin/dashboard">
                      <LayoutDashboard className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">Painel Admin</span>
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/admin/users">
                      <Users className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">Usuários</span>
                    </Link>
                  </Button>
                </>
              )}
              <Button asChild size="sm">
                <Link href="/tickets/new">
                  <PlusCircle className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">Novo Chamado</span>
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
