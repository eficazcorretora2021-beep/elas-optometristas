import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, EmptyState, NotConfigured, PageHero } from "@/components/ui/misc";
import { SupplierCard, type Supplier } from "@/components/cards";
import { SUPPLIER_CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Fornecedores e equipamentos", description: "Diretório de fornecedores de equipamentos optométricos, instrumentos, lentes, acessórios e manutenção.", alternates: { canonical: "/fornecedores" } };

export default async function FornecedoresPage({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  let items: Supplier[] = [];
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    let q = supabase.from("suppliers").select("*").eq("status", "publicado");
    if (categoria && categoria in SUPPLIER_CATEGORIES) q = q.eq("category", categoria);
    const { data } = await q.order("sponsored", { ascending: false }).order("name").limit(200);
    items = (data ?? []) as Supplier[];
  }
  return (
    <>
      <PageHero eyebrow="Diretório" title="Fornecedores e equipamentos" description="Empresas do segmento óptico e optométrico. Conteúdos patrocinados são sempre identificados." image="/imagens/temas/fornecedores.svg">
        <Link href="/contato?assunto=Inclusão de fornecedor" className="btn-outline-light">Quero ser incluído</Link>
      </PageHero>
      <Container className="py-10">
        <nav className="mb-8 flex flex-wrap gap-2">
          <Link href="/fornecedores" className={`btn-sm ${!categoria ? "btn-navy" : "btn-outline"}`}>Todas</Link>
          {Object.entries(SUPPLIER_CATEGORIES).map(([k, v]) => <Link key={k} href={`/fornecedores?categoria=${k}`} className={`btn-sm ${categoria === k ? "btn-navy" : "btn-outline"}`}>{v}</Link>)}
        </nav>
        {!isSupabaseConfigured && <NotConfigured />}
        {items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((s) => <SupplierCard key={s.id} s={s} />)}</div> : <EmptyState title="Nenhum fornecedor nesta categoria ainda" />}
        <p className="mt-8 text-xs text-slate-500">A presença no diretório não representa recomendação técnica. Itens marcados como “Conteúdo patrocinado” têm apoio comercial.</p>
      </Container>
    </>
  );
}
