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
      <div className="grid gap-3 sm:grid-cols-2">
        {Object.values(ROLES).map((r) => <div key={r.label} className="rounded-lg bg-white p-3 text-sm"><strong>{r.label}:</strong> {r.description}</div>)}
      </div>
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
