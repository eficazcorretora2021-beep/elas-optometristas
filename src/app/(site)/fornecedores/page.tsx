import { isBuildPhase } from "@/lib/env";
import type { Metadata } from "next";
import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, NotConfigured, PageHero } from "@/components/ui/misc";
import { type Supplier } from "@/components/cards";
import { SupplierGrid } from "@/components/PublicLists";

export const revalidate = 300;
export const metadata: Metadata = { title: "Fornecedores e equipamentos", description: "Diretório de fornecedores de equipamentos optométricos, instrumentos, lentes, acessórios e manutenção.", alternates: { canonical: "/fornecedores" } };

export default async function FornecedoresPage() {
  let items: Supplier[] = [];
  if (isSupabaseConfigured) {
    const { data, error } = await createPublicClient()!.from("suppliers").select("*").eq("status", "publicado").order("sponsored", { ascending: false }).order("name").limit(300);
    if (error && !isBuildPhase()) throw new Error(error.message); // mantém a última versão boa no cache
    items = (data ?? []) as Supplier[];
  }
  return (
    <>
      <PageHero eyebrow="Diretório" title="Fornecedores e equipamentos" description="Empresas do segmento óptico e optométrico. Conteúdos patrocinados são sempre identificados." image="/imagens/temas/fornecedores.svg">
        <Link href="/contato?assunto=Inclusão de fornecedor" className="btn-outline-light">Quero ser incluído</Link>
      </PageHero>
      <Container className="py-10">
        {!isSupabaseConfigured && <NotConfigured />}
        <SupplierGrid items={items} />
        <p className="mt-8 text-xs text-slate-500">A presença no diretório não representa recomendação técnica. Itens marcados como “Conteúdo patrocinado” têm apoio comercial.</p>
      </Container>
    </>
  );
}
