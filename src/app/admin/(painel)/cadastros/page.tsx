import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { EDUCATION, REQUEST_STATUS, STATES, INVITE_STATUS } from "@/lib/constants";
import { formatDateTime, formatPhone } from "@/lib/format";

export default async function Cadastros({ searchParams }: { searchParams: Promise<{ status?: string; estado?: string; q?: string; ok?: string }> }) {
  await requireStaff("moderadora");
  const sp = await searchParams;
  const supabase = await createClient();
  let q = supabase.from("membership_requests").select("id,protocol,full_name,city,state,phone,education,status,invite_status,created_at");
  if (sp.status && sp.status in REQUEST_STATUS) q = q.eq("status", sp.status);
  if (sp.estado) q = q.eq("state", sp.estado);
  if (sp.q) q = q.or(`full_name.ilike.%${sp.q.replace(/[%_,()]/g, "").slice(0, 60)}%,protocol.ilike.%${sp.q.replace(/[%_,()]/g, "").slice(0, 20)}%`);
  const { data } = await q.order("created_at", { ascending: false }).limit(500);
  const rows = data ?? [];
  const tone: Record<string, string> = { aguardando: "bg-amber-50 text-amber-800", aprovada: "bg-emerald-50 text-emerald-700", recusada: "bg-red-50 text-red-700", info_solicitada: "bg-navy-100 text-navy-800" };
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-navy-900">Cadastros para a comunidade</h1>
      {sp.ok && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Feito.</div>}
      <form className="flex flex-wrap gap-2" method="get">
        <input name="q" defaultValue={sp.q} placeholder="Nome ou protocolo" className="field-input w-56" />
        <select name="status" defaultValue={sp.status ?? ""} className="field-input w-56">
          <option value="">Todos os status</option>
          {Object.entries(REQUEST_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select name="estado" defaultValue={sp.estado ?? ""} className="field-input w-44">
          <option value="">Todos os estados</option>
          {STATES.map((s) => <option key={s.uf} value={s.uf}>{s.name}</option>)}
        </select>
        <button className="btn-navy btn-sm">Filtrar</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-100 text-xs uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">Nome</th><th className="px-4 py-3">Local</th><th className="px-4 py-3">WhatsApp</th><th className="px-4 py-3">Formação</th><th className="px-4 py-3">Enviado</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Convite</th></tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3"><Link href={`/admin/cadastros/${r.id}`} className="font-semibold text-navy-900 hover:underline">{r.full_name}</Link><p className="font-mono text-xs text-slate-400">{r.protocol}</p></td>
                <td className="px-4 py-3">{r.city} – {r.state}</td>
                <td className="px-4 py-3">{formatPhone(r.phone)}</td>
                <td className="px-4 py-3">{EDUCATION[r.education]}</td>
                <td className="px-4 py-3">{formatDateTime(r.created_at)}</td>
                <td className="px-4 py-3"><span className={`badge ${tone[r.status]}`}>{REQUEST_STATUS[r.status]}</span></td>
                <td className="px-4 py-3 text-xs">{r.status === "aprovada" ? INVITE_STATUS[r.invite_status] : "—"}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Nenhum cadastro encontrado.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
