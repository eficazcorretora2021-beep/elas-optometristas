import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff, can } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ENTITIES } from "@/lib/entities";
import { EntityForm } from "@/components/admin/EntityForm";
import { saveEntity, deleteEntity } from "@/app/admin/actions";
import { formatDateTime, isoDateFromNow } from "@/lib/format";

export default async function EntityEdit({ params }: { params: Promise<{ entity: string; id: string }> }) {
  const { entity, id } = await params;
  const def = ENTITIES[entity];
  if (!def) notFound();
  const staff = await requireStaff(...def.roles);
  const isNew = id === "novo";
  let values: Record<string, unknown> = { status: def.table === "opportunities" ? "publicada" : "rascunho", origin: "contratante_direto", kind: "curso", modality: "online" };
  if (def.table === "opportunities") values.expires_on = isoDateFromNow(30);
  let revisions: { id: number; action: string; changed_at: string; snapshot: { status?: string; title?: string } }[] = [];
  if (!isNew) {
    if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
    const supabase = await createClient();
    const { data } = await supabase.from(def.table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    values = data;
    if (def.table === "news") {
      const { data: rev } = await supabase.from("news_revisions").select("id,action,changed_at,snapshot").eq("news_id", id).order("changed_at", { ascending: false }).limit(20);
      revisions = (rev ?? []) as typeof revisions;
    }
  }
  const { publicPath, ...plain } = def;
  const pub = !isNew ? publicPath?.(values) : null;
  const action = saveEntity.bind(null, entity, isNew ? null : id);
  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={`/admin/conteudo/${entity}`} className="text-sm text-gold-700">← {def.label}</Link>
          <h1 className="text-3xl font-semibold text-navy-900">{isNew ? `Nova ${def.singular}` : String(values[def.titleField] ?? "")}</h1>
        </div>
        {pub && <a href={pub} target="_blank" className="btn-outline btn-sm">Ver no site</a>}
      </div>
      <EntityForm entityKey={entity} def={plain} values={values} action={action} />
      {revisions.length > 0 && (
        <div className="card p-5">
          <h2 className="mb-2 text-lg font-semibold text-navy-900">Histórico de atualizações</h2>
          <ul className="space-y-1 text-sm text-slate-600">
            {revisions.map((r) => <li key={r.id}>{formatDateTime(r.changed_at)} · {r.action === "insert" ? "criada" : r.action === "update" ? "editada" : "excluída"} · status: {r.snapshot?.status}</li>)}
          </ul>
        </div>
      )}
      {!isNew && can(staff) && (
        <form action={deleteEntity} className="card border-red-200 p-5">
          <input type="hidden" name="entity" value={entity} />
          <input type="hidden" name="id" value={id} />
          <p className="mb-2 text-sm text-slate-600">Excluir remove definitivamente. Para manter o histórico, prefira mudar o status para Arquivado, Cancelada ou Expirada.</p>
          <button className="btn-danger btn-sm">Excluir definitivamente</button>
        </form>
      )}
    </div>
  );
}
