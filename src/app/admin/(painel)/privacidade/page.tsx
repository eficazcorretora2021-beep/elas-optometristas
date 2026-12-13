import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { updatePrivacyRequest } from "@/app/admin/actions";

const TYPES: Record<string, string> = { acesso: "Acesso", correcao: "Correção", exclusao: "Exclusão", revogacao: "Revogação de consentimento", outro: "Outro" };
const ST: Record<string, string> = { recebida: "Recebida", em_atendimento: "Em atendimento", concluida: "Concluída", indeferida: "Indeferida" };

export default async function PrivacidadeAdmin() {
  await requireStaff("admin_geral");
  const supabase = await createClient();
  const { data } = await supabase.from("privacy_requests").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-900">Solicitações LGPD</h1>
        <p className="text-sm text-slate-600">Prazo recomendado de resposta: até 15 dias. Para exclusão, localize o cadastro pelo protocolo em Cadastros e use “Excluir cadastro e foto”. Confirme a identidade antes de atender.</p>
      </div>
      {(data ?? []).map((r) => (
        <article key={r.id} className="card space-y-2 p-5 text-sm">
          <p className="font-semibold text-navy-900">{TYPES[r.request_type]} · {r.name}</p>
          <p className="text-slate-500">{r.contact} {r.protocol && `· protocolo ${r.protocol}`} · {formatDateTime(r.created_at)}</p>
          {r.details && <p className="whitespace-pre-line">{r.details}</p>}
          <form action={updatePrivacyRequest} className="grid gap-2 sm:grid-cols-[200px_1fr_auto]">
            <input type="hidden" name="id" value={r.id} />
            <select name="status" defaultValue={r.status} className="field-input">{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <input name="response_note" defaultValue={r.response_note ?? ""} placeholder="Registro do atendimento" className="field-input" />
            <button className="btn-navy btn-sm">Salvar</button>
          </form>
        </article>
      ))}
      {!data?.length && <p className="text-slate-500">Nenhuma solicitação.</p>}
    </div>
  );
}
