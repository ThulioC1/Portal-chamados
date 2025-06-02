
import { Home } from 'lucide-react'; // Alterado de Building2 para Home
import Link from 'next/link';

const Logo = ({ className }: { className?: string }) => {
  return (
    <Link href="/dashboard" className={`flex items-center gap-2 text-xl font-headline font-semibold ${className}`}>
      <Home className="h-6 w-6 text-primary" /> {/* Alterado de Building2 para Home */}
      <span>Central de Ajuda AMLMF</span> {/* Alterado o nome do site */}
    </Link>
  );
};

export default Logo;
