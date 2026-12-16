import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

// Mostrada no lugar de todas as páginas públicas até o lançamento do site
// (Configurações → "Lançamento do site"). Quem está logada no painel vê o site normal.
export const metadata: Metadata = {
  title: "Em breve",
  robots: { index: false, follow: false },
};

export default function EmBrevePage() {
  return (
    <div className="flex min-h-screen flex-col bg-navy-900 text-cream-50">
      <main id="conteudo" className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-8 px-6 py-16 text-center">
        <Logo tone="light" />
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold-300">Em breve</p>
          <h1 className="font-display text-3xl leading-tight sm:text-4xl">Estamos preparando uma novidade para você.</h1>
          <p className="text-cream-200/90">
            Em breve, a Rede Nacional de Mulheres Optometristas terá a sua casa na internet. Aguarde!
          </p>
        </div>
        <Link href="/cadastro" className="btn btn-gold">Quero fazer parte da comunidade</Link>
      </main>
      <footer className="py-6 text-center text-xs text-cream-200/70">ELAS OPTOMETRISTAS · Rede Nacional de Mulheres Optometristas</footer>
    </div>
  );
}
