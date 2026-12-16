import type { Metadata } from "next";
import { Logo } from "@/components/Logo";

// Formulário avulso: sem menu, sem rodapé e sem links para o site (o site ainda é surpresa).
// Depois do lançamento, Configurações → "Lançamento do site" libera o link para o site.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CadastroLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <header className="bg-navy-900 py-5 text-cream-50">
        <div className="mx-auto max-w-3xl px-4">
          <Logo tone="light" />
        </div>
      </header>
      <main id="conteudo" className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-8">{children}</main>
      <footer className="py-6 text-center text-xs text-slate-500">ELAS OPTOMETRISTAS · Rede Nacional de Mulheres Optometristas</footer>
    </div>
  );
}
