import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatPhone, waLink } from "@/lib/format";
import { updateMessage } from "@/app/admin/actions";

const ST: Record<string, string> = { novo: "Novo", respondido: "Respondido", arquivado: "Arquivado" };

export default async function Mensagens() {
  await requireStaff("moderadora");
  const supabase = await createClient();
  const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-navy-900">Mensagens e sugestões</h1>
      <div className="space-y-3">
        {(data ?? []).map((m) => (
          <article key={m.id} className={`card p-5 ${m.status === "novo" ? "ring-1 ring-gold-400" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy-900">{m.kind === "sugestao" ? "💡 " : ""}{m.subject}</p>
              <p className="text-xs text-slate-500">{formatDateTime(m.created_at)}</p>
            </div>
            <p className="text-sm text-slate-500">{m.name} {m.email && <>· <a href={`mailto:${m.email}`} className="text-gold-700">{m.email}</a></>} {m.phone && <>· <a href={waLink(m.phone)} target="_blank" className="text-gold-700">{formatPhone(m.phone)}</a></>}</p>
            <p className="mt-2 whitespace-pre-line text-sm">{m.message}</p>
            <form action={updateMessage} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={m.id} />
              <select name="status" defaultValue={m.status} className="field-input w-44">{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <button className="btn-outline btn-sm">Atualizar</button>
            </form>
          </article>
        ))}
        {!data?.length && <p className="text-slate-500">Nenhuma mensagem.</p>}
      </div>
    </div>
  );
}
