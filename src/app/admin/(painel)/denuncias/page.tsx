import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { REPORT_STATUS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { updateReport } from "@/app/admin/actions";

export default async function Denuncias() {
  await requireStaff("moderadora");
  const supabase = await createClient();
  const { data } = await supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-900">Relatos recebidos (VAMOS DENUNCIAR)</h1>
        <p className="text-sm text-slate-600">Relatos são privados. Para publicar algo na área VAMOS DENUNCIAR, crie uma notícia com área “Vamos denunciar”, marque como verificada e descreva a documentação analisada.</p>
      </div>
      <div className="space-y-4">
        {(data ?? []).map((r) => (
          <details key={r.id} className="card p-5" open={r.status === "recebido"}>
            <summary className="cursor-pointer">
              <span className="font-semibold text-navy-900">{r.subject}</span>
              <span className="ml-2 text-xs text-slate-500">{formatDateTime(r.created_at)} · {REPORT_STATUS[r.status]}</span>
            </summary>
            <div className="mt-3 space-y-2 text-sm">
              <p className="whitespace-pre-line">{r.description}</p>
              <p className="text-slate-500">{[r.city, r.state].filter(Boolean).join(" – ")}</p>
              {r.evidence_links && <p className="whitespace-pre-line break-all"><strong>Documentação:</strong> {r.evidence_links}</p>}
              <p><strong>Relatado por:</strong> {r.reporter_name || "anônimo"} {r.reporter_contact && `· ${r.reporter_contact}`}</p>
              <form action={updateReport} className="grid gap-2 pt-2 sm:grid-cols-[220px_1fr_auto]">
                <input type="hidden" name="id" value={r.id} />
                <select name="status" defaultValue={r.status} className="field-input">
                  {Object.entries(REPORT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <input name="moderator_note" defaultValue={r.moderator_note ?? ""} placeholder="Nota da moderação" className="field-input" />
                <button className="btn-navy btn-sm">Salvar</button>
              </form>
            </div>
          </details>
        ))}
        {!data?.length && <p className="text-slate-500">Nenhum relato recebido.</p>}
      </div>
    </div>
  );
}
