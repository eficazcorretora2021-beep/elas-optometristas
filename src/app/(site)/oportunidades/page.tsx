import { isBuildPhase } from "@/lib/env";
import type { Metadata } from "next";
import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, NotConfigured, PageHero } from "@/components/ui/misc";
import { type Opportunity } from "@/components/cards";
import { OpportunityBoard } from "@/components/PublicLists";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Mural Nacional de Oportunidades",
  description: "Diárias, vagas fixas, plantões, substituições e campanhas de saúde visual para profissionais da Optometria em todo o Brasil.",
  alternates: { canonical: "/oportunidades" },
};

export default async function OportunidadesPage() {
  let items: Opportunity[] = [];
  if (isSupabaseConfigured) {
    const { data, error } = await createPublicClient()!
      .from("public_opportunities")
      .select("*")
      .order("status", { ascending: true })
      .order("urgent", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(400);
    if (error && !isBuildPhase()) throw new Error(error.message); // mantém a última versão boa no cache
    items = (data ?? []) as Opportunity[];
  }
  return (
    <>
      <PageHero eyebrow="Mural nacional" title="Oportunidades na Optometria" description="Vagas revisadas pela equipe. O selo verde indica oportunidade enviada diretamente pelo contratante; o selo âmbar indica vaga compartilhada por terceiros." image="/imagens/temas/oportunidades.svg">
        <Link href="/oportunidades/nova" className="btn-gold">Divulgar uma oportunidade</Link>
      </PageHero>
      <Container className="py-10">
        {!isSupabaseConfigured && <NotConfigured />}
        <OpportunityBoard items={items} />
        <p className="mt-8 text-xs text-slate-500">
          A ELAS OPTOMETRISTAS divulga oportunidades como um mural colaborativo e não intermedeia contratações. Confirme sempre as condições diretamente com o contratante. A lista é atualizada a cada minuto.
        </p>
      </Container>
    </>
  );
}
