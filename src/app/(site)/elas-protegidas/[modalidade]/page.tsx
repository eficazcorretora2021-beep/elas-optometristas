import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/misc";
import { ProtegidasIcon } from "@/components/protegidas/ProtegidasIcon";
import { QuoteForm } from "@/components/protegidas/QuoteForm";
import { MODALITIES, modalityBySlug } from "@/lib/protegidas";
import { DEFAULT_CORRETORA_NOME, getCorretora } from "@/lib/corretora";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return MODALITIES.map((m) => ({ modalidade: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ modalidade: string }> }): Promise<Metadata> {
  const m = modalityBySlug((await params).modalidade);
  if (!m) return {};
  return {
    title: { absolute: `${m.title} | ELAS PROTEGIDAS` },
    description: `${m.description} Solicite sua cotação em todo o Brasil pelo ELAS PROTEGIDAS.`,
    alternates: { canonical: `/elas-protegidas/${m.slug}` },
  };
}

export default async function ModalidadePage({ params }: { params: Promise<{ modalidade: string }> }) {
  const m = modalityBySlug((await params).modalidade);
  if (!m) notFound();
  const corretora = await getCorretora();
  return (
    <>
      <section className="hero-bg text-cream-50">
        <div className="mx-auto flex max-w-4xl items-center gap-5 px-4 py-10 sm:px-6">
          <span className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-cream-50/10 text-gold-400 sm:flex">
            <ProtegidasIcon name={m.icon} className="h-12 w-12" />
          </span>
          <div>
            <nav aria-label="Você está em" className="text-sm text-cream-200/80">
              <Link href="/elas-protegidas" className="hover:text-gold-300">ELAS PROTEGIDAS</Link> <span aria-hidden="true">›</span> Cotação
            </nav>
            <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{m.title}</h1>
            <p className="mt-2 text-cream-200/90">{m.description}</p>
          </div>
        </div>
      </section>
      <Container className="max-w-3xl py-10">
        <QuoteForm slug={m.slug} corretoraNome={corretora.nome || DEFAULT_CORRETORA_NOME} />
      </Container>
    </>
  );
}
