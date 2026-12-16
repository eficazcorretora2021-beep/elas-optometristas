/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff, can } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { EDUCATION, INVITE_STATUS, REFUSAL_MESSAGE, REQUEST_STATUS } from "@/lib/constants";
import { formatDateTime, formatPhone, instagramUrl, waLink } from "@/lib/format";
import { deleteMembership, setInviteStatus } from "@/app/admin/actions";
import { DecisionForm } from "@/components/admin/DecisionForm";
import { getSettings } from "@/lib/data";
import { welcomeMessage } from "@/lib/welcome";

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="grid grid-cols-[170px_1fr] gap-2 border-b border-cream-200 py-2 text-sm"><dt className="text-slate-500">{k}</dt><dd>{v || "—"}</dd></div>;
}

export default async function CadastroDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireStaff("moderadora");
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const { data: r } = await supabase.from("membership_requests").select("*").eq("id", id).maybeSingle();
  if (!r) notFound();
  const [{ data: admins }, photo, reviewer] = await Promise.all([
    supabase.from("whatsapp_admins").select("id,name,phone,active").eq("active", true).order("name"),
    r.photo_path ? supabase.storage.from("submissions").createSignedUrl(r.photo_path, 600) : Promise.resolve({ data: null }),
    r.reviewed_by ? supabase.from("profiles").select("full_name,email").eq("id", r.reviewed_by).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const waAdmin = (admins ?? []).find((a) => a.id === r.whatsapp_admin_id);
  const firstName = r.full_name.split(" ")[0];
  const welcome = r.message_to_applicant || welcomeMessage(await getSettings());
  const inviteText = r.invite_link
    ? `Olá, ${firstName}! Aqui é da ELAS OPTOMETRISTAS. Sua solicitação foi aprovada. Este é o seu convite individual para a nossa comunidade: ${r.invite_link} . A entrada só acontece se você aceitar.\n\n${welcome}`
    : `Olá, ${firstName}! Aqui é da ELAS OPTOMETRISTAS. Sua solicitação foi aprovada. Posso enviar seu convite individual para a comunidade?\n\n${welcome}`;

  return (
    <div className="max-w-5xl space-y-6">
      <Link href="/admin/cadastros" className="text-sm text-gold-700">← Cadastros</Link>
      <div className="flex flex-wrap items-center gap-4">
        <div className="h-24 w-24 overflow-hidden rounded-2xl bg-cream-200">
          {photo.data?.signedUrl ? <img src={photo.data.signedUrl} alt={`Foto de ${r.full_name}`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center font-display text-3xl text-gold-600">{firstName[0]}</div>}
        </div>
        <div>
          <h1 className="text-3xl font-semibold text-navy-900">{r.full_name}</h1>
          <p className="font-mono text-sm text-slate-500">{r.protocol} · enviado em {formatDateTime(r.created_at)}</p>
          <p className="mt-1 text-sm font-semibold text-navy-800">{REQUEST_STATUS[r.status]}</p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-2 text-lg font-semibold text-navy-900">Dados enviados</h2>
          <dl>
            <Row k="Cidade / Estado" v={`${r.city} – ${r.state} (${r.region})`} />
            <Row k="WhatsApp" v={<a href={waLink(r.phone)} target="_blank" className="text-gold-700 underline">{formatPhone(r.phone)}</a>} />
            <Row k="Formação" v={EDUCATION[r.education] + (r.education_other ? ` – ${r.education_other}` : "")} />
            <Row k="Instituição" v={r.institution} />
            <Row k="Instagram" v={r.instagram && <a href={instagramUrl(r.instagram)!} target="_blank" className="text-gold-700 underline">@{r.instagram}</a>} />
            <Row k="Apresentação" v={<span className="whitespace-pre-line">{r.bio}</span>} />
            <Row k="Consentimentos" v={<ul className="text-xs"><li>✓ Tratamento de dados</li><li>✓ Política de privacidade</li><li>{r.consent_image ? "✓" : "✗"} Uso de imagem</li><li>{r.consent_map ? "✓" : "✗"} Aparecer no mapa</li></ul>} />
          </dl>
        </div>
        <div className="space-y-6">
          <DecisionForm
            id={r.id}
            status={r.status}
            admins={(admins ?? []).map((a) => ({ id: a.id, name: a.name }))}
            defaults={{ whatsapp_admin_id: r.whatsapp_admin_id ?? "", invite_link: r.invite_link ?? "", message_to_applicant: r.message_to_applicant ?? (r.status === "aprovada" ? "" : welcome), internal_note: r.internal_note ?? "" }}
            refusal={REFUSAL_MESSAGE}
          />
          {r.status === "aprovada" && (
            <div className="card space-y-3 p-5">
              <h2 className="text-lg font-semibold text-navy-900">Convite individual</h2>
              <dl>
                <Row k="Responsável" v={waAdmin?.name} />
                <Row k="Aprovada em" v={formatDateTime(r.decided_at)} />
                <Row k="Aprovada por" v={reviewer.data?.full_name || reviewer.data?.email} />
                <Row k="Status do convite" v={INVITE_STATUS[r.invite_status]} />
                <Row k="Enviado em" v={formatDateTime(r.invite_sent_at)} />
              </dl>
              <a href={waLink(r.phone, inviteText)} target="_blank" rel="noopener noreferrer" className="btn-gold btn-sm">Enviar convite pelo WhatsApp</a>
              <p className="text-xs text-slate-500">Abre o WhatsApp com a mensagem pronta para a integrante. Depois de enviar, registre abaixo.</p>
              <form action={setInviteStatus} className="flex flex-wrap gap-2">
                <input type="hidden" name="id" value={r.id} />
                <select name="invite_status" defaultValue={r.invite_status} className="field-input w-56">
                  {Object.entries(INVITE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button className="btn-navy btn-sm">Registrar</button>
              </form>
            </div>
          )}
          {can(staff) && (
            <form action={deleteMembership} className="card p-5">
              <input type="hidden" name="id" value={r.id} />
              <p className="mb-2 text-xs text-slate-500">Use para atender pedidos de exclusão (LGPD). Remove o cadastro e a foto.</p>
              <button className="btn-danger btn-sm">Excluir cadastro e foto</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
