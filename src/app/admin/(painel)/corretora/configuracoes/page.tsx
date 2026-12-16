import Link from "next/link";
import { requireCorretora } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPhone } from "@/lib/format";
import { CorretoraDadosForm, CorretoraMemberForm } from "@/components/admin/CorretoraForms";
import { removeCorretoraMember } from "@/app/admin/corretora-actions";
import type { CorretoraDados } from "@/lib/corretora";

export default async function CorretoraConfig({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const me = await requireCorretora();
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: cfg } = await supabase.from("corretora_settings").select("value").eq("key", "dados").maybeSingle();
  const dados = (cfg?.value as CorretoraDados) ?? {};
  const { data: members } = await supabase.from("corretora_members").select("user_id,created_at").order("created_at");
  const ids = (members ?? []).map((m) => m.user_id);
  const admin = createAdminClient();
  const { data: profiles } = admin && ids.length ? await admin.from("profiles").select("id,full_name,email").in("id", ids) : { data: [] };
  const byId = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]));
  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/corretora" className="text-sm text-navy-700 hover:underline">← Voltar às solicitações</Link>
      <h1 className="text-3xl font-semibold text-navy-900">ELAS PROTEGIDAS: configurações da corretora</h1>
      {!dados.whatsapp_corretora && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          O WhatsApp oficial ainda não foi cadastrado. Sem ele, as solicitações ficam só aqui no painel e a interessada não é levada ao WhatsApp.
        </div>
      )}
      {dados.whatsapp_corretora && <p className="text-sm text-slate-600">WhatsApp atual: <strong>{formatPhone(dados.whatsapp_corretora)}</strong></p>}
      <CorretoraDadosForm values={dados} />

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-semibold text-navy-900">Equipe da corretora</h2>
        <p className="text-sm text-slate-600">
          Só estas pessoas veem as solicitações de seguro. Nem as administradoras da comunidade veem, a menos que estejam nesta lista.
          A pessoa precisa já ter acesso ao painel (a administradora geral convida em Equipe do painel; para quem só atende seguros, use a função &ldquo;Equipe da corretora&rdquo;).
        </p>
        {sp.ok === "removida" && <p className="text-sm text-emerald-800">Acesso removido.</p>}
        {sp.erro === "voce" && <p className="text-sm text-red-700">Você não pode remover a si mesma.</p>}
        <ul className="divide-y divide-cream-200 rounded-lg border border-cream-200 bg-white text-sm">
          {(members ?? []).map((m) => (
            <li key={m.user_id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <span>
                <strong>{byId[m.user_id]?.full_name || "—"}</strong> <span className="text-slate-500">{byId[m.user_id]?.email}</span>
              </span>
              {m.user_id === me.id ? (
                <span className="text-xs text-slate-400">Você</span>
              ) : (
                <form action={removeCorretoraMember}>
                  <input type="hidden" name="user_id" value={m.user_id} />
                  <button className="btn-outline btn-sm">Remover acesso</button>
                </form>
              )}
            </li>
          ))}
        </ul>
        <CorretoraMemberForm />
      </section>

      <section className="card space-y-2 p-5 text-sm text-slate-700">
        <h2 className="text-lg font-semibold text-navy-900">Segurança e LGPD</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>As solicitações encerradas são apagadas sozinhas depois de 12 meses; as sem proposta aceita, depois de 24 meses.</li>
          <li>Toda alteração, exclusão e exportação fica registrada no histórico de ações (sem os dados das clientes).</li>
          <li>O formulário não pede CPF, documentos nem dados de saúde. Se precisar deles, peça por um canal seguro e com autorização.</li>
        </ul>
      </section>
    </div>
  );
}
