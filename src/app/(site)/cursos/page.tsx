import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, EmptyState, NotConfigured, PageHero } from "@/components/ui/misc";
import { CourseCard, type Course } from "@/components/cards";
import { COURSE_KINDS, MODALITIES } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cursos e capacitações", description: "Cursos, congressos, workshops e palestras para profissionais da Optometria.", alternates: { canonical: "/cursos" } };

export default async function CursosPage({ searchParams }: { searchParams: Promise<{ tipo?: string; modalidade?: string }> }) {
  const { tipo, modalidade } = await searchParams;
  let items: Course[] = [];
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    let q = supabase.from("courses").select("*").eq("status", "publicado");
    if (tipo && tipo in COURSE_KINDS) q = q.eq("kind", tipo);
    if (modalidade && modalidade in MODALITIES) q = q.eq("modality", modalidade);
    const { data } = await q.order("start_date", { ascending: true, nullsFirst: false }).limit(100);
    items = (data ?? []) as Course[];
  }
  return (
    <>
      <PageHero eyebrow="Capacitação" title="Cursos e capacitações" description="Cursos online e presenciais, congressos, workshops e palestras." image="/imagens/temas/cursos.svg">
        <Link href="/contato?assunto=Sugestão de curso" className="btn-outline-light">Sugerir um curso</Link>
      </PageHero>
      <Container className="py-10">
        <nav className="mb-8 flex flex-wrap gap-2">
          <Link href="/cursos" className={`btn-sm ${!tipo && !modalidade ? "btn-navy" : "btn-outline"}`}>Todos</Link>
          {Object.entries(COURSE_KINDS).map(([k, v]) => <Link key={k} href={`/cursos?tipo=${k}`} className={`btn-sm ${tipo === k ? "btn-navy" : "btn-outline"}`}>{v}</Link>)}
          {Object.entries(MODALITIES).map(([k, v]) => <Link key={k} href={`/cursos?modalidade=${k}`} className={`btn-sm ${modalidade === k ? "btn-navy" : "btn-outline"}`}>{v}</Link>)}
        </nav>
        {!isSupabaseConfigured && <NotConfigured />}
        {items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((c) => <CourseCard key={c.id} c={c} />)}</div> : <EmptyState title="Nenhum curso publicado ainda" description="Instituições podem sugerir cursos pela página de contato." />}
      </Container>
    </>
  );
}
