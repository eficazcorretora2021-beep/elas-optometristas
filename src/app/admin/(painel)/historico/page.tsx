import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";

const ENT: Record<string, string> = { membership_requests: "Cadastro", opportunities: "Oportunidade", news: "Notícia", courses: "Curso", suppliers: "Fornecedor", testimonials: "Depoimento", reports: "Relato", whatsapp_admins: "Adm. WhatsApp", profiles: "Equipe", site_settings: "Configuração", privacy_requests: "LGPD", events: "Evento" };
const ACT: Record<string, string> = { insert: "criou", update: "alterou", delete: "excluiu" };

export default async function Historico({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  await requireStaff("admin_geral");
  const page = Math.max(0, Number((await searchParams).p ?? 0) || 0);
  const supabase = await createClient();
  const { data } = await supabase.from("audit_log").select("*").order("created_at", { ascending: false }).range(page * 100, page * 100 + 99);
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-navy-900">Histórico de ações</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-100 text-xs uppercase text-slate-500"><tr><th className="px-4 py-2">Quando</th><th className="px-4 py-2">Quem</th><th className="px-4 py-2">Ação</th><th className="px-4 py-2">Detalhes</th></tr></thead>
          <tbody className="divide-y divide-cream-200">
            {(data ?? []).map((l) => (
              <tr key={l.id}>
                <td className="whitespace-nowrap px-4 py-2">{formatDateTime(l.created_at)}</td>
                <td className="px-4 py-2">{l.actor_email || (l.actor_id ? l.actor_id.slice(0, 8) : "público/sistema")}</td>
                <td className="px-4 py-2">{ACT[l.action] ?? l.action} {ENT[l.entity] ?? l.entity}</td>
                <td className="px-4 py-2 font-mono text-xs text-slate-500">{l.details?.campos ? `campos: ${l.details.campos.join(", ")}` : ""}{l.details?.status?.para ? ` · status: ${l.details.status.de ?? "—"} → ${l.details.status.para}` : ""}{l.details?.formato ? `formato: ${l.details.formato}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2">
        {page > 0 && <a href={`?p=${page - 1}`} className="btn-outline btn-sm">← Mais recentes</a>}
        {(data?.length ?? 0) === 100 && <a href={`?p=${page + 1}`} className="btn-outline btn-sm">Mais antigas →</a>}
      </div>
    </div>
  );
}
