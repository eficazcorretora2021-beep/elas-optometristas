import { isBuildPhase } from "@/lib/env";
import type { Metadata } from "next";
import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, EmptyState, NotConfigured, PageHero } from "@/components/ui/misc";
import { TestimonialCard, type Testimonial } from "@/components/cards";

export const revalidate = 300;
export const metadata: Metadata = { title: "Elas fazem a diferença", description: "Histórias que fortalecem nossa profissão: depoimentos de mulheres optometristas de todo o Brasil.", alternates: { canonical: "/historias" } };

export default async function HistoriasPage() {
  let items: Testimonial[] = [];
  if (isSupabaseConfigured) {
    const supabase = createPublicClient()!;
    const { data, error } = await supabase.from("public_testimonials").select("*").order("reviewed_at", { ascending: false }).limit(60);
    if (error && !isBuildPhase()) throw new Error(error.message); // mantém a última versão boa no cache
    items = (data ?? []) as Testimonial[];
  }
  return (
    <>
      <PageHero eyebrow="Elas fazem a diferença" title="Histórias que fortalecem nossa profissão" description="Trajetórias reais, publicadas com autorização e após aprovação da moderação." image="/imagens/temas/historias.svg">
        <Link href="/historias/enviar" className="btn-gold">Compartilhar minha história</Link>
      </PageHero>
      <Container className="py-10">
        {!isSupabaseConfigured && <NotConfigured />}
        {items.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{items.map((t) => <TestimonialCard key={t.id} t={t} />)}</div> : <EmptyState title="Sua história pode ser a primeira" action={<Link href="/historias/enviar" className="btn-gold btn-sm">Contar minha história</Link>} />}
      </Container>
    </>
  );
}
