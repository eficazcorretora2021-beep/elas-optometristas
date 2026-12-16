import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { MembershipForm } from "@/components/forms/MembershipForm";

// Formulário avulso para compartilhar por link (WhatsApp, Instagram, e-mail):
// só o formulário, sem o menu do site. Os dados entram na mesma fila de aprovação
// do painel (Cadastros) que o formulário da página "Faça parte".
export const metadata: Metadata = {
  title: "Formulário de cadastro",
  description: "Formulário de cadastro da rede ELAS OPTOMETRISTAS. Cada pedido é analisado por uma administradora.",
  alternates: { canonical: "/comunidade" },
  robots: { index: false, follow: true },
};

export default function CadastroPage() {
  return (
    <div className="min-h-screen bg-cream-50">
      <header className="bg-navy-900 py-5 text-cream-50">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4">
          <Logo tone="light" />
        </div>
      </header>
      <main id="conteudo" className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <div className="space-y-2">
          <p className="eyebrow">Formulário de cadastro</p>
          <h1 className="text-3xl font-semibold text-navy-900 sm:text-4xl">Faça parte da rede ELAS OPTOMETRISTAS</h1>
          <p className="text-slate-700">
            Preencha seus dados e envie. Uma administradora analisa cada pedido e, se aprovado, seu cadastro entra na rede e você recebe
            um convite individual. Seus dados não aparecem publicamente.
          </p>
        </div>
        <MembershipForm />
        <p className="pb-6 text-center text-sm text-slate-500">
          Quer conhecer a rede antes? <Link href="/" className="font-semibold text-gold-700 underline">Visite o site</Link>
        </p>
      </main>
    </div>
  );
}
