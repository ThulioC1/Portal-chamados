
import Link from 'next/link';

// SVG que representa o logo fornecido pelo usuário
const CustomLogoIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {/* Parte externa da casa (agora laranja) */}
    <path d="M3 9.5l9-7 9 7V20a2 2 0 01-2 2H5a2 2 0 01-2-2z" fill="currentColor" stroke="none" />
    {/* Parte interna da casa/porta (mantém a cor de fundo) */}
    <path d="M7 19v-7.25A1.75 1.75 0 018.75 10h6.5A1.75 1.75 0 0117 11.75V19" fill="var(--background)" stroke="none" />
  </svg>
);


const Logo = ({ className }: { className?: string }) => {
  return (
    <Link href="/dashboard" className={`flex items-center gap-2 text-xl font-headline font-semibold ${className}`}>
      {/* Alterado de text-primary para text-orange-500 */}
      <CustomLogoIcon className="h-7 w-7 text-orange-500" /> 
      <span>Central de Ajuda AMLMF</span>
    </Link>
  );
};

export default Logo;
