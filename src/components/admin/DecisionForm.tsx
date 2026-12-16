"use client";
import { useActionState, useState } from "react";
import { decideMembership } from "@/app/admin/actions";
import { FormAlert, SubmitButton } from "@/components/ui/form";

type Props = {
  id: string;
  status: string;
  admins: { id: string; name: string }[];
  defaults: { whatsapp_admin_id: string; invite_link: string; message_to_applicant: string; internal_note: string };
  refusal: string;
};

export function DecisionForm({ id, status, admins, defaults, refusal }: Props) {
  const [state, action] = useActionState(decideMembership, null);
  const [decision, setDecision] = useState(status === "aguardando" ? "aprovada" : status);
  return (
    <form action={action} className="card space-y-4 p-5">
      <input type="hidden" name="id" value={id} />
      <h2 className="text-lg font-semibold text-navy-900">Análise</h2>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {[
          ["aprovada", "Aprovar"],
          ["recusada", "Recusar"],
          ["info_solicitada", "Pedir informações"],
          ["aguardando", "Voltar para análise"],
        ].map(([v, l]) => (
          <label key={v} className={`cursor-pointer rounded-lg border p-2 text-center ${decision === v ? "border-navy-800 bg-navy-900 text-cream-50" : "border-cream-200"}`}>
            <input type="radio" name="decision" value={v} checked={decision === v} onChange={() => setDecision(v)} className="sr-only" />
            {l}
          </label>
        ))}
      </div>
      {decision === "aprovada" && (
        <>
          <div>
            <label className="field-label">Administradora responsável pelo convite *</label>
            <select name="whatsapp_admin_id" defaultValue={defaults.whatsapp_admin_id} className="field-input" required>
              <option value="">Selecione</option>
              {admins.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Link de convite do WhatsApp (opcional)</label>
            <input name="invite_link" defaultValue={defaults.invite_link} placeholder="https://chat.whatsapp.com/..." className="field-input" />
            <p className="field-hint">Se informado, aparece para a integrante na consulta de situação. Você também pode enviar o convite direto pelo WhatsApp.</p>
          </div>
          <div>
            <label className="field-label">Mensagem de boas-vindas</label>
            <textarea name="message_to_applicant" defaultValue={defaults.message_to_applicant} rows={6} className="field-input" />
            <p className="field-hint">Já vem preenchida com a mensagem padrão (Configurações). Pode ajustar só para esta pessoa.</p>
          </div>
        </>
      )}
      {decision === "info_solicitada" && (
        <div>
          <label className="field-label">Quais informações são necessárias? *</label>
          <textarea name="message_to_applicant" defaultValue={defaults.message_to_applicant} rows={3} className="field-input" required />
        </div>
      )}
      {decision === "recusada" && <p className="rounded-lg bg-cream-100 p-3 text-sm text-slate-700">A candidata verá: “{refusal}”</p>}
      <div>
        <label className="field-label">Nota interna (só a equipe vê)</label>
        <textarea name="internal_note" defaultValue={defaults.internal_note} rows={2} className="field-input" />
      </div>
      <FormAlert state={state} />
      <SubmitButton className="btn-navy" pendingText="Salvando...">Registrar decisão</SubmitButton>
    </form>
  );
}
