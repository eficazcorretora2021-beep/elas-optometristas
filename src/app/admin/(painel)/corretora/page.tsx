import Link from "next/link";
import { requireCorretora } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { STATES } from "@/lib/constants";
import { formatDateTime, formatPhone } from "@/lib/format";
import { INSURANCE_STATUS, MODALITIES, STATUS_TONE } from "@/lib/protegidas";

type SP = { status?: string; modalidade?: string; estado?: string; cidade?: string; de?: string; ate?: string; q?: string; ok?: string };


const clean = (v: string | undefined, n: number) => (v ?? "").replace(/[%_,()*]/g, "").trim().slice(0, n);
const isDate = (v?: string) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

export default async function CorretoraPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireCorretora();
  const sp = await searchParams;
  const supabase = await createClient();
  // Política de retenção: remove o que passou do prazo (ver aviso de privacidade).
  await supabase.rpc("insurance_retention");

  let q = supabase.from("insurance_requests").select("id,protocol,modality,full_name,phone,city,state,status,created_at,return_date");
  if (sp.status && sp.status in INSURANCE_STATUS) q = q.eq("status", sp.status);
  if (sp.modalidade && MODALITIES.some((m) => m.slug === sp.modalidade)) q = q.eq("modality", sp.modalidade);
  if (sp.estado) q = q.eq("state", clean(sp.estado, 2));
  if (clean(sp.cidade, 60)) q = q.ilike("city", `%${clean(sp.cidade, 60)}%`);
  if (isDate(sp.de)) q = q.gte("created_at", `${sp.de}T00:00:00-03:00`);
  if (isDate(sp.ate)) q = q.lte("created_at", `${sp.ate}T23:59:59-03:00`);
  if (clean(sp.q, 60)) q = q.or(`full_name.ilike.%${clean(sp.q, 60)}%,protocol.ilike.%${clean(sp.q, 20)}%`);
  const { data, error } = await q.order("created_at", { ascending: false }).limit(1000);
  const rows = data ?? [];

  const { data: all } = await supabase.from("insurance_requests").select("status").limit(10000);
  const counts: Record<string, number> = {};
  for (const r of all ?? []) counts[r.status] = (counts[r.status] ?? 0) + 1;

  const exportQs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "ok") as [string, string][]).toString();
  const modTitle = Object.fromEntries(MODALITIES.map((m) => [m.slug, m.title]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-navy-900">ELAS PROTEGIDAS: solicitações</h1>
          <p className="text-sm text-slate-600">Área restrita à corretora. Só as pessoas autorizadas pela corretora veem estes dados.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/corretora/configuracoes" className="btn-outline btn-sm">WhatsApp, dados e equipe</Link>
          <a href={`/admin/corretora-exportar?${exportQs}`} className="btn-navy btn-sm">Exportar relatório (CSV)</a>
        </div>
      </div>
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-800">Não foi possível carregar: {error.message}</div>}
      {sp.ok === "excluida" && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Solicitação excluída.</div>}

      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {Object.entries(INSURANCE_STATUS).map(([k, v]) => (
          <Link key={k} href={`/admin/corretora?status=${k}`} className={`card p-4 ${sp.status === k ? "ring-2 ring-gold-400" : ""}`}>
            <p className="font-display text-3xl text-navy-900">{counts[k] ?? 0}</p>
            <p className="text-sm text-slate-600">{v}</p>
          </Link>
        ))}
      </div>

      <form className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4" method="get">
        <input name="q" defaultValue={sp.q} placeholder="Nome ou protocolo" className="field-input" aria-label="Nome ou protocolo" />
        <select name="modalidade" defaultValue={sp.modalidade ?? ""} className="field-input" aria-label="Modalidade">
          <option value="">Todas as modalidades</option>
          {MODALITIES.map((m) => <option key={m.slug} value={m.slug}>{m.title}</option>)}
        </select>
        <select name="status" defaultValue={sp.status ?? ""} className="field-input" aria-label="Status">
          <option value="">Todos os status</option>
          {Object.entries(INSURANCE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select name="estado" defaultValue={sp.estado ?? ""} className="field-input" aria-label="Estado">
          <option value="">Todos os estados</option>
          {STATES.map((s) => <option key={s.uf} value={s.uf}>{s.name}</option>)}
        </select>
        <input name="cidade" defaultValue={sp.cidade} placeholder="Cidade" className="field-input" aria-label="Cidade" />
        <label className="flex items-center gap-2 text-sm">De <input type="date" name="de" defaultValue={sp.de} className="field-input" /></label>
        <label className="flex items-center gap-2 text-sm">Até <input type="date" name="ate" defaultValue={sp.ate} className="field-input" /></label>
        <div className="flex gap-2">
          <button className="btn-navy btn-sm">Filtrar</button>
          <Link href="/admin/corretora" className="btn-ghost btn-sm">Limpar</Link>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-100 text-xs uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">Nome</th><th className="px-4 py-3">Modalidade</th><th className="px-4 py-3">Local</th><th className="px-4 py-3">WhatsApp</th><th className="px-4 py-3">Recebida</th><th className="px-4 py-3">Retorno</th><th className="px-4 py-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3"><Link href={`/admin/corretora/${r.id}`} className="font-semibold text-navy-900 hover:underline">{r.full_name}</Link><p className="font-mono text-xs text-slate-400">{r.protocol}</p></td>
                <td className="px-4 py-3">{modTitle[r.modality]}</td>
                <td className="px-4 py-3">{r.city} – {r.state}</td>
                <td className="px-4 py-3">{formatPhone(r.phone)}</td>
                <td className="px-4 py-3">{formatDateTime(r.created_at)}</td>
                <td className="px-4 py-3">{r.return_date ? r.return_date.split("-").reverse().join("/") : "—"}</td>
                <td className="px-4 py-3"><span className={`badge ${STATUS_TONE[r.status]}`}>{INSURANCE_STATUS[r.status]}</span></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Nenhuma solicitação encontrada.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
