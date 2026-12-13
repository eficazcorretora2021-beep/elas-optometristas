import { isBuildPhase } from "@/lib/env";
import type { Metadata } from "next";
import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, NotConfigured, PageHero } from "@/components/ui/misc";
import { type Course } from "@/components/cards";
import { CourseGrid } from "@/components/PublicLists";

export const revalidate = 300;
export const metadata: Metadata = { title: "Cursos e capacitações", description: "Cursos, congressos, workshops e palestras para profissionais da Optometria.", alternates: { canonical: "/cursos" } };

export default async function CursosPage() {
  let items: Course[] = [];
  if (isSupabaseConfigured) {
    const { data, error } = await createPublicClient()!.from("courses").select("*").eq("status", "publicado").order("start_date", { ascending: true, nullsFirst: false }).limit(200);
    if (error && !isBuildPhase()) throw new Error(error.message); // mantém a última versão boa no cache
    items = (data ?? []) as Course[];
  }
  return (
    <>
      <PageHero eyebrow="Capacitação" title="Cursos e capacitações" description="Cursos online e presenciais, congressos, workshops e palestras." image="/imagens/temas/cursos.svg">
        <Link href="/contato?assunto=Sugestão de curso" className="btn-outline-light">Sugerir um curso</Link>
      </PageHero>
      <Container className="py-10">
        {!isSupabaseConfigured && <NotConfigured />}
        <CourseGrid items={items} />
      </Container>
    </>
  );
}
