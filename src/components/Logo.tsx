
import { Building2 } from 'lucide-react'; // Using a generic icon for placeholder
import Link from 'next/link';

const Logo = ({ className }: { className?: string }) => {
  return (
    <Link href="/dashboard" className={`flex items-center gap-2 text-xl font-headline font-semibold ${className}`}>
      <Building2 className="h-6 w-6 text-primary" />
      <span>Central de Ajuda Callisto</span>
    </Link>
  );
};

export default Logo;
