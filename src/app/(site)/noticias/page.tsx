import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, EmptyState, NotConfigured, PageHero } from "@/components/ui/misc";
import { NewsCard, type News } from "@/components/cards";
import { HIGHLIGHT_AREAS } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Notícias e debates nacionais",
  description: "Notícias verificadas e debates sobre a Optometria no Brasil, com fonte identificada.",
  alternates: { canonical: "/noticias" },
};

export default async function NoticiasPage({ searchParams }: { searchParams: Promise<{ area?: string; categoria?: string }> }) {
  const { area, categoria } = await searchParams;
  let items: News[] = [];
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    let q = supabase.from("news").select("id,slug,title,summary,image_url,image_alt,category,source_name,source_url,published_date,cta_label,cta_url,area").eq("status", "publicado");
    if (area && area in HIGHLIGHT_AREAS) q = q.eq("area", area);
    if (categoria) q = q.eq("category", categoria);
    const { data } = await q.order("published_date", { ascending: false }).limit(60);
    items = (data ?? []) as News[];
  }
  return (
    <>
      <PageHero eyebrow="Informação com fonte" title="Notícias e debates" description="Toda notícia publicada aqui identifica a fonte. Não publicamos boatos, decisões ou leis sem confirmação oficial." image="/imagens/temas/noticias.svg" />
      <Container className="py-10">
        <nav className="mb-8 flex flex-wrap gap-2" aria-label="Filtrar por área">
          <Link href="/noticias" className={`btn-sm ${!area ? "btn-navy" : "btn-outline"}`}>Todas</Link>
          {Object.entries(HIGHLIGHT_AREAS).map(([k, v]) => (
            <Link key={k} href={`/noticias?area=${k}`} className={`btn-sm ${area === k ? "btn-navy" : "btn-outline"}`}>{v.title}</Link>
          ))}
        </nav>
        {!isSupabaseConfigured && <NotConfigured />}
        {items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((n) => <NewsCard key={n.id} n={n} />)}</div>
        ) : (
          <EmptyState title="Nenhuma notícia encontrada" />
        )}
      </Container>
    </>
  );
}
