import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { WhatsappAdminForm } from "@/components/admin/forms";
import { deleteWhatsappAdmin } from "@/app/admin/actions";

export default async function Administradoras() {
  await requireStaff("admin_geral");
  const supabase = await createClient();
  const { data } = await supabase.from("whatsapp_admins").select("*").order("name");
  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-900">Administradoras do WhatsApp</h1>
        <p className="text-sm text-slate-600">Responsáveis pelos convites da comunidade. Os telefones servem apenas para contato e <strong>não</strong> dão acesso ao painel. Para acesso ao painel, use “Equipe do painel”.</p>
      </div>
      <div className="card space-y-3 p-5">
        {(data ?? []).map((a) => (
          <div key={a.id} className="flex flex-col gap-1 border-b border-cream-200 pb-3">
            <WhatsappAdminForm a={a} />
            <form action={deleteWhatsappAdmin}><input type="hidden" name="id" value={a.id} /><button className="text-xs text-red-700">Remover</button></form>
          </div>
        ))}
        <p className="pt-2 text-sm font-semibold text-navy-900">Adicionar nova administradora</p>
        <WhatsappAdminForm />
      </div>
    </div>
  );
}
