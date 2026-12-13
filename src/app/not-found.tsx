import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <LogoMark className="h-20 w-20" />
      <h1 className="text-4xl font-semibold text-navy-900">Página não encontrada</h1>
      <p className="text-slate-600">O conteúdo pode ter sido removido ou o endereço está incorreto.</p>
      <Link href="/" className="btn-gold">Voltar ao início</Link>
    </div>
  );
}
