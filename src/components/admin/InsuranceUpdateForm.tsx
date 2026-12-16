"use client";
import { useActionState } from "react";
import { updateInsuranceRequest } from "@/app/admin/corretora-actions";
import { FormAlert, SubmitButton } from "@/components/ui/form";
import { INSURANCE_STATUS, INSURERS } from "@/lib/protegidas";

type Values = { status: string; insurer_consulted: string; proposal_value: string; return_date: string; commercial_notes: string };

export function InsuranceUpdateForm({ id, values }: { id: string; values: Values }) {
  const [state, action] = useActionState(updateInsuranceRequest, null);
  return (
    <form action={action} className="card space-y-4 p-5">
      <input type="hidden" name="id" value={id} />
      <h2 className="text-lg font-semibold text-navy-900">Atendimento</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="field-label">Situação</label>
          <select id="status" name="status" defaultValue={values.status} className="field-input">
            {Object.entries(INSURANCE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="insurer_consulted" className="field-label">Seguradora(s) consultada(s)</label>
          <input id="insurer_consulted" name="insurer_consulted" list="seguradoras" defaultValue={values.insurer_consulted} className="field-input" maxLength={200} />
          <datalist id="seguradoras">{INSURERS.map((i) => <option key={i} value={i} />)}</datalist>
        </div>
        <div>
          <label htmlFor="proposal_value" className="field-label">Valor da proposta (R$)</label>
          <input id="proposal_value" name="proposal_value" inputMode="decimal" placeholder="Ex.: 1.250,00" defaultValue={values.proposal_value} className="field-input" />
        </div>
        <div>
          <label htmlFor="return_date" className="field-label">Data de retorno</label>
          <input id="return_date" name="return_date" type="date" defaultValue={values.return_date} className="field-input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="commercial_notes" className="field-label">Observações comerciais</label>
          <textarea id="commercial_notes" name="commercial_notes" rows={4} maxLength={5000} defaultValue={values.commercial_notes} className="field-input" />
          <p className="field-hint">Não registre aqui informações de saúde.</p>
        </div>
      </div>
      <FormAlert state={state} />
      <SubmitButton className="btn-navy btn-sm" pendingText="Salvando...">Salvar atendimento</SubmitButton>
    </form>
  );
}
