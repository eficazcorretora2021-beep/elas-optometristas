import { isBuildPhase } from "@/lib/env";
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, EmptyState, NotConfigured, PageHero } from "@/components/ui/misc";
import { formatDateTime, isoNowMinusHours, safeUrl } from "@/lib/format";

export const revalidate = 300;
export const metadata: Metadata = { title: "Agenda de eventos e congressos", alternates: { canonical: "/agenda" } };

type Ev = { id: string; title: string; description: string | null; start_at: string; end_at: string | null; location: string | null; city: string | null; state: string | null; url: string | null };

export default async function AgendaPage() {
  let items: Ev[] = [];
  if (isSupabaseConfigured) {
    const supabase = createPublicClient()!;
    const { data, error } = await supabase.from("events").select("*").eq("status", "publicado").gte("start_at", isoNowMinusHours(24)).order("start_at").limit(100);
    if (error && !isBuildPhase()) throw new Error(error.message); // mantém a última versão boa no cache
    items = (data ?? []) as Ev[];
  }
  return (
    <>
      <PageHero eyebrow="Agenda" title="Eventos e congressos" description="Datas importantes para a Optometria." image="/imagens/temas/agenda.svg" />
      <Container className="max-w-3xl py-10">
        {!isSupabaseConfigured && <NotConfigured />}
        {items.length ? (
          <ol className="space-y-4">
            {items.map((e) => (
              <li key={e.id} className="card flex gap-4 p-5">
                <div className="w-20 shrink-0 rounded-xl bg-navy-900 p-2 text-center text-cream-50">
                  <p className="font-display text-3xl leading-none">{new Date(e.start_at).toLocaleDateString("pt-BR", { day: "2-digit", timeZone: "America/Sao_Paulo" })}</p>
                  <p className="text-xs uppercase text-gold-300">{new Date(e.start_at).toLocaleDateString("pt-BR", { month: "short", timeZone: "America/Sao_Paulo" })}</p>
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold text-navy-900">{e.title}</h2>
                  <p className="text-sm text-slate-500">{formatDateTime(e.start_at)}{e.location ? ` · ${e.location}` : ""}{e.city ? ` · ${e.city}${e.state ? "–" + e.state : ""}` : ""}</p>
                  {e.description && <p className="text-sm text-slate-700">{e.description}</p>}
                  {safeUrl(e.url) && <a href={safeUrl(e.url)!} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm mt-2">Mais informações</a>}
                </div>
              </li>
            ))}
          </ol>
        ) : <EmptyState title="Nenhum evento agendado" description="Organiza um evento? Envie pela página de contato." />}
      </Container>
    </>
  );
}
