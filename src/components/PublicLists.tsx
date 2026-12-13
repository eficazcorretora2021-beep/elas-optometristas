"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CourseCard, NewsCard, OpportunityCard, SupplierCard, type Course, type News, type Opportunity, type Supplier } from "@/components/cards";
import { EmptyState } from "@/components/ui/misc";
import { COURSE_KINDS, HIGHLIGHT_AREAS, JOB_TYPES, MODALITIES, REGIONS, SERVICE_TYPES, STATES, SUPPLIER_CATEGORIES } from "@/lib/constants";

function Chips({ options, value, onChange, allLabel = "Todos" }: { options: Record<string, string>; value: string; onChange: (v: string) => void; allLabel?: string }) {
  return (
    <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filtros">
      <button type="button" onClick={() => onChange("")} className={`btn-sm ${!value ? "btn-navy" : "btn-outline"}`}>{allLabel}</button>
      {Object.entries(options).map(([k, v]) => (
        <button key={k} type="button" onClick={() => onChange(k)} className={`btn-sm ${value === k ? "btn-navy" : "btn-outline"}`} aria-pressed={value === k}>{v}</button>
      ))}
    </div>
  );
}

export function NewsGrid({ items }: { items: News[] }) {
  const initial = useSearchParams().get("area") ?? "";
  const [area, setArea] = useState(initial in HIGHLIGHT_AREAS ? initial : "");
  const shown = items.filter((n) => !area || n.area === area);
  return (
    <>
      <Chips options={Object.fromEntries(Object.entries(HIGHLIGHT_AREAS).map(([k, v]) => [k, v.title]))} value={area} onChange={setArea} allLabel="Todas" />
      {shown.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((n) => <NewsCard key={n.id} n={n} />)}</div> : <EmptyState title="Nenhuma notícia encontrada" />}
    </>
  );
}

export function CourseGrid({ items }: { items: Course[] }) {
  const [f, setF] = useState("");
  const opts = { ...Object.fromEntries(Object.entries(COURSE_KINDS).map(([k, v]) => [`k:${k}`, v])), ...Object.fromEntries(Object.entries(MODALITIES).map(([k, v]) => [`m:${k}`, v])) };
  const shown = items.filter((c) => !f || (f.startsWith("k:") ? c.kind === f.slice(2) : c.modality === f.slice(2)));
  return (
    <>
      <Chips options={opts} value={f} onChange={setF} />
      {shown.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((c) => <CourseCard key={c.id} c={c} />)}</div> : <EmptyState title="Nenhum curso publicado ainda" description="Instituições podem sugerir cursos pela página de contato." />}
    </>
  );
}

export function SupplierGrid({ items }: { items: Supplier[] }) {
  const [cat, setCat] = useState("");
  const shown = items.filter((s) => !cat || s.category === cat);
  return (
    <>
      <Chips options={SUPPLIER_CATEGORIES} value={cat} onChange={setCat} allLabel="Todas" />
      {shown.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((s) => <SupplierCard key={s.id} s={s} />)}</div> : <EmptyState title="Nenhum fornecedor nesta categoria ainda" />}
    </>
  );
}

export function OpportunityBoard({ items }: { items: Opportunity[] }) {
  const [f, setF] = useState({ estado: "", cidade: "", regiao: "", tipo: "", atendimento: "", data: "", urgente: false });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((o) => ({ ...o, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));
  const norm = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const shown = useMemo(
    () =>
      items.filter(
        (o) =>
          (!f.estado || o.state === f.estado) &&
          (!f.regiao || o.region === f.regiao) &&
          (!f.cidade || norm(o.city).includes(norm(f.cidade))) &&
          (!f.tipo || o.job_type === f.tipo) &&
          (!f.atendimento || o.service_type === f.atendimento) &&
          (!f.data || (o.date_end ?? o.date_start ?? o.expires_on) >= f.data) &&
          (!f.urgente || o.urgent),
      ),
    [items, f],
  );
  const any = Object.values(f).some(Boolean);
  return (
    <>
      <form className="card mb-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Filtros" onSubmit={(e) => e.preventDefault()}>
        <select value={f.estado} onChange={set("estado")} className="field-input" aria-label="Estado">
          <option value="">Todos os estados</option>
          {STATES.map((s) => <option key={s.uf} value={s.uf}>{s.name}</option>)}
        </select>
        <input value={f.cidade} onChange={set("cidade")} placeholder="Cidade" className="field-input" aria-label="Cidade" />
        <select value={f.regiao} onChange={set("regiao")} className="field-input" aria-label="Região">
          <option value="">Todas as regiões</option>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select value={f.tipo} onChange={set("tipo")} className="field-input" aria-label="Tipo de vaga">
          <option value="">Todos os tipos de vaga</option>
          {Object.entries(JOB_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={f.atendimento} onChange={set("atendimento")} className="field-input" aria-label="Tipo de atendimento">
          <option value="">Todos os atendimentos</option>
          {Object.entries(SERVICE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <span className="shrink-0">A partir de</span>
          <input type="date" value={f.data} onChange={set("data")} className="field-input" />
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-cream-200 px-3 text-sm">
          <input type="checkbox" checked={f.urgente} onChange={set("urgente")} className="accent-navy-800" /> Somente urgentes
        </label>
        {any && <button type="button" className="btn-ghost" onClick={() => setF({ estado: "", cidade: "", regiao: "", tipo: "", atendimento: "", data: "", urgente: false })}>Limpar filtros</button>}
      </form>
      <p className="mb-4 text-sm text-slate-500" aria-live="polite">{shown.length} oportunidade(s) encontrada(s)</p>
      {shown.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
      ) : (
        <EmptyState title="Nenhuma oportunidade com estes filtros" description="Tente ampliar a busca ou volte em breve." />
      )}
    </>
  );
}
