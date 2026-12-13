import { isBuildPhase } from "@/lib/env";
import type { Metadata } from "next";
import { Suspense } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, NotConfigured, PageHero } from "@/components/ui/misc";
import { type News } from "@/components/cards";
import { NewsGrid } from "@/components/PublicLists";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Notícias e debates nacionais",
  description: "Notícias verificadas e debates sobre a Optometria no Brasil, com fonte identificada.",
  alternates: { canonical: "/noticias" },
};

export default async function NoticiasPage() {
  let items: News[] = [];
  if (isSupabaseConfigured) {
    const { data, error } = await createPublicClient()!
      .from("news")
      .select("id,slug,title,summary,image_url,image_alt,category,source_name,source_url,published_date,cta_label,cta_url,area")
      .eq("status", "publicado")
      .order("published_date", { ascending: false })
      .limit(120);
    if (error && !isBuildPhase()) throw new Error(error.message); // mantém a última versão boa no cache
    items = (data ?? []) as News[];
  }
  return (
    <>
      <PageHero eyebrow="Informação com fonte" title="Notícias e debates" description="Toda notícia publicada aqui identifica a fonte. Não publicamos boatos, decisões ou leis sem confirmação oficial." image="/imagens/temas/noticias.svg" />
      <Container className="py-10">
        {!isSupabaseConfigured && <NotConfigured />}
        <Suspense><NewsGrid items={items} /></Suspense>
      </Container>
    </>
  );
}
