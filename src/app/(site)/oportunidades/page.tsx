import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, EmptyState, NotConfigured, PageHero } from "@/components/ui/misc";
import { OpportunityCard, type Opportunity } from "@/components/cards";
import { JOB_TYPES, REGIONS, SERVICE_TYPES, STATES } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Mural Nacional de Oportunidades",
  description: "Diárias, vagas fixas, plantões, substituições e campanhas de saúde visual para profissionais da Optometria em todo o Brasil.",
  alternates: { canonical: "/oportunidades" },
};

type SP = { estado?: string; cidade?: string; regiao?: string; tipo?: string; atendimento?: string; data?: string; urgente?: string };

export default async function OportunidadesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  let items: Opportunity[] = [];
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    let q = supabase.from("public_opportunities").select("*");
    if (sp.estado && STATES.some((s) => s.uf === sp.estado)) q = q.eq("state", sp.estado);
    if (sp.regiao && (REGIONS as readonly string[]).includes(sp.regiao)) q = q.eq("region", sp.regiao);
    if (sp.cidade) q = q.ilike("city", `%${sp.cidade.replace(/[%_,()]/g, "").slice(0, 60)}%`);
    if (sp.tipo && sp.tipo in JOB_TYPES) q = q.eq("job_type", sp.tipo);
    if (sp.atendimento && sp.atendimento in SERVICE_TYPES) q = q.eq("service_type", sp.atendimento);
    if (sp.data && /^\d{4}-\d{2}-\d{2}$/.test(sp.data)) q = q.or(`date_start.gte.${sp.data},date_end.gte.${sp.data}`);
    if (sp.urgente === "1") q = q.eq("urgent", true);
    const { data } = await q.order("status", { ascending: true }).order("urgent", { ascending: false }).order("created_at", { ascending: false }).limit(100);
    items = (data ?? []) as Opportunity[];
  }
  const hasFilter = Object.values(sp).some(Boolean);

  return (
    <>
      <PageHero eyebrow="Mural nacional" title="Oportunidades na Optometria" description="Vagas revisadas pela equipe. O selo verde indica oportunidade enviada diretamente pelo contratante; o selo âmbar indica vaga compartilhada por terceiros." image="/imagens/temas/oportunidades.svg">
        <Link href="/oportunidades/nova" className="btn-gold">Divulgar uma oportunidade</Link>
      </PageHero>
      <Container className="py-10">
        <form className="card mb-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4" method="get" aria-label="Filtros">
          <select name="estado" defaultValue={sp.estado ?? ""} className="field-input" aria-label="Estado">
            <option value="">Todos os estados</option>
            {STATES.map((s) => <option key={s.uf} value={s.uf}>{s.name}</option>)}
          </select>
          <input name="cidade" defaultValue={sp.cidade ?? ""} placeholder="Cidade" className="field-input" aria-label="Cidade" />
          <select name="regiao" defaultValue={sp.regiao ?? ""} className="field-input" aria-label="Região">
            <option value="">Todas as regiões</option>
            {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <select name="tipo" defaultValue={sp.tipo ?? ""} className="field-input" aria-label="Tipo de vaga">
            <option value="">Todos os tipos de vaga</option>
            {Object.entries(JOB_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select name="atendimento" defaultValue={sp.atendimento ?? ""} className="field-input" aria-label="Tipo de atendimento">
            <option value="">Todos os atendimentos</option>
            {Object.entries(SERVICE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <span className="shrink-0">A partir de</span>
            <input type="date" name="data" defaultValue={sp.data ?? ""} className="field-input" />
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-cream-200 px-3 text-sm">
            <input type="checkbox" name="urgente" value="1" defaultChecked={sp.urgente === "1"} className="accent-navy-800" /> Somente urgentes
          </label>
          <div className="flex gap-2">
            <button className="btn-navy flex-1" type="submit">Filtrar</button>
            {hasFilter && <Link href="/oportunidades" className="btn-ghost">Limpar</Link>}
          </div>
        </form>
        {!isSupabaseConfigured && <NotConfigured />}
        <p className="mb-4 text-sm text-slate-500">{items.length} oportunidade(s) encontrada(s)</p>
        {items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
        ) : (
          <EmptyState title="Nenhuma oportunidade com estes filtros" description="Tente ampliar a busca ou volte em breve." />
        )}
        <p className="mt-8 text-xs text-slate-500">
          A ELAS OPTOMETRISTAS divulga oportunidades como um mural colaborativo e não intermedeia contratações. Confirme sempre as condições diretamente com o contratante.
        </p>
      </Container>
    </>
  );
}
