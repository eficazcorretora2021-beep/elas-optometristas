import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff, can } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ENTITIES } from "@/lib/entities";
import { formatDate, formatDateTime } from "@/lib/format";
import { setEntityStatus, runExpireOpportunities } from "@/app/admin/actions";

export default async function EntityList({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<{ status?: string; q?: string; ok?: string }> }) {
  const { entity } = await params;
  const sp = await searchParams;
  const def = ENTITIES[entity];
  if (!def) notFound();
  const staff = await requireStaff(...def.roles);
  const supabase = await createClient();
  let q = supabase.from(def.table).select("*");
  if (sp.status && def.statusOptions && sp.status in def.statusOptions) q = q.eq(def.statusField!, sp.status);
  if (sp.q) q = q.ilike(def.titleField, `%${sp.q.replace(/[%_,()]/g, "").slice(0, 60)}%`);
  const { data, error } = await q.order(def.order.column, { ascending: def.order.ascending }).limit(300);
  const rows = (data ?? []) as Record<string, unknown>[];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-navy-900">{def.label}</h1>
          <p className="text-sm text-slate-600">{rows.length} registro(s)</p>
        </div>
        <div className="flex gap-2">
          {entity === "oportunidades" && (
            <form action={runExpireOpportunities}><button className="btn-outline btn-sm">Atualizar vencidas</button></form>
          )}
          {!(entity === "noticias" && !can(staff, "noticias")) && <Link href={`/admin/conteudo/${entity}/novo`} className="btn-gold">+ Nova {def.singular}</Link>}
        </div>
      </div>
      {sp.ok && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Alterações salvas.</div>}
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error.message}</div>}
      <form className="flex flex-wrap gap-2" method="get">
        <input name="q" defaultValue={sp.q} placeholder="Buscar pelo título" className="field-input w-64" />
        {def.statusOptions && (
          <select name="status" defaultValue={sp.status ?? ""} className="field-input w-56">
            <option value="">Todos os status</option>
            {Object.entries(def.statusOptions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        )}
        <button className="btn-navy btn-sm">Filtrar</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-100 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {def.listColumns.map((c) => <th key={c.name} className="px-4 py-3">{c.label}</th>)}
              <th className="px-4 py-3">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {rows.map((r) => {
              const pub = def.publicPath?.(r);
              const expired = entity === "oportunidades" && String(r.expires_on) < today && r.status === "publicada";
              return (
                <tr key={String(r.id)} className="align-top">
                  {def.listColumns.map((c) => {
                    const v = r[c.name];
                    let shown: string = v === null || v === undefined ? "—" : typeof v === "boolean" ? (v ? "Sim" : "Não") : String(v);
                    if (c.options && typeof v === "string") shown = c.options[v] ?? v;
                    if (/date|expires_on/.test(c.name) && typeof v === "string") shown = formatDate(v);
                    if (c.name === "start_at" && typeof v === "string") shown = formatDateTime(v);
                    return (
                      <td key={c.name} className="px-4 py-3">
                        {c.name === def.titleField ? <Link href={`/admin/conteudo/${entity}/${r.id}`} className="font-semibold text-navy-900 hover:underline">{shown}</Link> : shown}
                        {c.name === "status" && expired && <span className="ml-1 text-xs text-red-700">(vencida)</span>}
                        {c.name === def.titleField && r.urgent === true && <span className="ml-2 text-xs font-bold text-red-700">URGENTE</span>}
                      </td>
                    );
                  })}
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1">
                      {def.statusOptions && (
                        <form action={setEntityStatus} className="flex gap-1">
                          <input type="hidden" name="entity" value={entity} />
                          <input type="hidden" name="id" value={String(r.id)} />
                          <select name="status" defaultValue={String(r[def.statusField!])} className="rounded border border-cream-200 px-2 py-1 text-xs">
                            {Object.entries(def.statusOptions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                          </select>
                          <button className="btn-outline btn-sm">OK</button>
                        </form>
                      )}
                      <Link href={`/admin/conteudo/${entity}/${r.id}`} className="btn-ghost btn-sm">Editar</Link>
                      {pub && <a href={pub} target="_blank" className="btn-ghost btn-sm">Ver</a>}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!rows.length && <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={def.listColumns.length + 1}>Nada por aqui ainda.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
