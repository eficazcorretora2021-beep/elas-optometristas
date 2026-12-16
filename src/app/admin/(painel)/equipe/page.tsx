import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ROLES } from "@/lib/constants";
import { InviteForm } from "@/components/admin/forms";
import { updateTeamMember } from "@/app/admin/actions";

export default async function Equipe() {
  const me = await requireStaff("admin_geral");
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").order("created_at");
  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-900">Equipe do painel</h1>
        <p className="text-sm text-slate-600">Cada função tem somente as permissões necessárias. Sem função = sem acesso.</p>
      </div>
      <section aria-labelledby="funcoes" className="space-y-3">
        <h2 id="funcoes" className="text-xl font-semibold text-navy-900">O que cada função pode fazer</h2>
        <p className="text-sm text-slate-600">Todas as funções acessam &ldquo;Visão geral&rdquo; e &ldquo;Minha conta e segurança&rdquo;. Quem está como &ldquo;Sem acesso&rdquo; ou desmarcada em &ldquo;Ativa&rdquo; não entra no painel.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {Object.values(ROLES).map((r) => (
            <div key={r.label} className="card space-y-3 p-4 text-sm">
              <div>
                <h3 className="text-base font-semibold text-navy-900">{r.label}</h3>
                <p className="text-slate-600">{r.summary}</p>
              </div>
              <div>
                <p className="font-semibold text-emerald-800">Pode:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-700">{r.can.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
              <div>
                <p className="font-semibold text-red-800">Não pode:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-700">{r.cannot.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="card divide-y divide-cream-200">
        {(data ?? []).map((p) => (
          <form key={p.id} action={updateTeamMember} className="grid gap-2 p-4 sm:grid-cols-[1fr_240px_100px_auto] sm:items-center">
            <input type="hidden" name="id" value={p.id} />
            <div><p className="font-semibold text-navy-900">{p.full_name || "—"}</p><p className="text-xs text-slate-500">{p.email}</p></div>
            <select name="role" defaultValue={p.role ?? ""} className="field-input" disabled={p.id === me.id}>
              <option value="">Sem acesso</option>
              {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={p.active} disabled={p.id === me.id} className="accent-navy-800" /> Ativa</label>
            {p.id === me.id ? <span className="text-xs text-slate-400">Você</span> : <button className="btn-outline btn-sm">Salvar</button>}
          </form>
        ))}
      </div>
      <InviteForm />
    </div>
  );
}
