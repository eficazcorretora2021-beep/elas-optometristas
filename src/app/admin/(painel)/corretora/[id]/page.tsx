import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCorretora } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatPhone, waLink } from "@/lib/format";
import { INSURANCE_STATUS, STATUS_TONE, formatAnswer, modalityBySlug, type Answers } from "@/lib/protegidas";
import { InsuranceUpdateForm } from "@/components/admin/InsuranceUpdateForm";
import { deleteInsuranceRequest } from "@/app/admin/corretora-actions";

export default async function CorretoraDetalhe({ params }: { params: Promise<{ id: string }> }) {
  await requireCorretora();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const { data: r } = await supabase.from("insurance_requests").select("*").eq("id", id).maybeSingle();
  if (!r) notFound();
  const m = modalityBySlug(r.modality);
  const details = (r.details ?? {}) as Answers;
  const address = [r.street, r.number, r.complement, r.district].filter(Boolean).join(", ");
  const firstName = String(r.full_name).split(" ")[0];
  return (
    <div className="max-w-5xl space-y-6">
      <Link href="/admin/corretora" className="text-sm text-navy-700 hover:underline">← Voltar às solicitações</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-navy-900">{r.full_name}</h1>
          <p className="text-slate-600">{m?.title} · protocolo <span className="font-mono">{r.protocol}</span> · recebida em {formatDateTime(r.created_at)}</p>
        </div>
        <span className={`badge ${STATUS_TONE[r.status]}`}>{INSURANCE_STATUS[r.status]}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-3 p-5 text-sm">
          <h2 className="text-lg font-semibold text-navy-900">Contato</h2>
          <dl className="grid grid-cols-[8rem_1fr] gap-y-1.5">
            <dt className="text-slate-500">WhatsApp</dt><dd>{formatPhone(r.phone)}</dd>
            {r.email && <><dt className="text-slate-500">E-mail</dt><dd>{r.email}</dd></>}
            <dt className="text-slate-500">Endereço</dt><dd>{address || "Não informado"}</dd>
            <dt className="text-slate-500">Cidade/UF</dt><dd>{r.city}/{r.state} {r.region ? `(${r.region})` : ""}</dd>
            <dt className="text-slate-500">CEP</dt><dd>{String(r.cep).replace(/^(\d{5})(\d{3})$/, "$1-$2")}</dd>
            {r.contact_time && <><dt className="text-slate-500">Horário</dt><dd>{r.contact_time}</dd></>}
            <dt className="text-slate-500">Consentimento</dt><dd>Aviso de privacidade e compartilhamento aceitos em {formatDateTime(r.consent_at)}</dd>
          </dl>
          <a className="btn-navy btn-sm" href={waLink(r.phone, `Olá, ${firstName}! Aqui é da corretora, sobre a sua solicitação ${r.protocol} do ELAS PROTEGIDAS.`)} target="_blank" rel="noopener noreferrer">
            Conversar no WhatsApp
          </a>
        </section>

        <section className="card space-y-3 p-5 text-sm">
          <h2 className="text-lg font-semibold text-navy-900">Informações para a cotação</h2>
          <dl className="space-y-2">
            {m?.questions.map((q) => {
              const v = formatAnswer(q, details[q.name]);
              return v ? (
                <div key={q.name}>
                  <dt className="text-slate-500">{q.label}</dt>
                  <dd className="whitespace-pre-line font-medium text-navy-900">{v}</dd>
                </div>
              ) : null;
            })}
          </dl>
        </section>
      </div>

      <InsuranceUpdateForm
        id={r.id}
        values={{
          status: r.status,
          insurer_consulted: r.insurer_consulted ?? "",
          proposal_value: r.proposal_value != null ? Number(r.proposal_value).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "",
          return_date: r.return_date ?? "",
          commercial_notes: r.commercial_notes ?? "",
        }}
      />
      {r.updated_by && <p className="text-xs text-slate-500">Última atualização em {formatDateTime(r.updated_at)}.</p>}

      <form action={deleteInsuranceRequest} className="card space-y-2 border-red-200 p-5 text-sm">
        <input type="hidden" name="id" value={r.id} />
        <h2 className="font-semibold text-red-800">Excluir solicitação</h2>
        <p className="text-slate-600">Use quando a interessada pedir a exclusão dos dados (LGPD). Não dá para desfazer.</p>
        <label className="flex items-center gap-2"><input type="checkbox" required className="h-4 w-4 accent-red-700" /> Confirmo que quero excluir esta solicitação</label>
        <button className="btn-danger btn-sm">Excluir definitivamente</button>
      </form>
    </div>
  );
}
