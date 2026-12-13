import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui/misc";
import { MembershipForm } from "@/components/forms/MembershipForm";

export const metadata: Metadata = {
  title: "Faça parte da comunidade",
  description: "Solicite seu ingresso na comunidade de WhatsApp da ELAS OPTOMETRISTAS.",
  alternates: { canonical: "/comunidade" },
};

export default function ComunidadePage() {
  return (
    <>
      <PageHero eyebrow="Comunidade" title="Faça parte da comunidade" description="Preencha a solicitação para ingressar no grupo de WhatsApp da rede. Cada pedido é analisado por uma administradora." image="/imagens/temas/comunidade.svg">
        <Link href="/comunidade/status" className="btn-outline-light">Já enviei: acompanhar</Link>
      </PageHero>
      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <MembershipForm />
        <aside className="space-y-4 text-sm">
          <div className="card p-5">
            <p className="eyebrow mb-2">Como funciona</p>
            <ol className="list-decimal space-y-2 pl-4 text-slate-700">
              <li>Você envia a solicitação e recebe um protocolo.</li>
              <li>Uma administradora analisa seus dados.</li>
              <li>Se aprovada, você recebe um convite individual.</li>
              <li>A entrada no grupo acontece somente se você aceitar o convite.</li>
            </ol>
          </div>
          <div className="card p-5">
            <p className="eyebrow mb-2">Seus dados</p>
            <p className="text-slate-700">O cadastro não aparece publicamente. Fotografia e mapa dependem de autorizações separadas e opcionais.</p>
            <Link href="/privacidade" className="mt-2 inline-block font-semibold text-gold-700">Política de Privacidade</Link>
          </div>
        </aside>
      </Container>
    </>
  );
}
