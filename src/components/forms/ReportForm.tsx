"use client";
import { useActionState } from "react";
import { submitReport } from "@/app/actions/public";
import { AntiSpam, Check, Field, FormAlert, Select, SubmitButton, TextArea } from "@/components/ui/form";
import { STATES } from "@/lib/constants";

const UF_OPTIONS = Object.fromEntries(STATES.map((s) => [s.uf, `${s.name} (${s.uf})`]));

export function ReportForm() {
  const [state, action] = useActionState(submitReport, null);
  const f = state?.fields ?? {};
  if (state?.ok) return <div className="card p-8 text-center font-display text-xl text-navy-900">{state.message}</div>;
  return (
    <form action={action} className="card relative space-y-5 p-6 sm:p-8">
      <AntiSpam />
      <Field label="Assunto" name="subject" required error={f.subject} />
      <TextArea label="Descreva o ocorrido" name="description" required rows={6} maxLength={5000} hint="Atenha-se aos fatos. Evite exposição de dados pessoais de terceiros." error={f.description} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cidade" name="city" error={f.city} />
        <Select label="Estado" name="state" options={UF_OPTIONS} error={f.state} />
      </div>
      <TextArea label="Documentação (links)" name="evidence_links" rows={3} hint="Links para documentos, publicações oficiais, prints hospedados etc." error={f.evidence_links} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Seu nome (opcional)" name="reporter_name" />
        <Field label="Contato para retorno (opcional)" name="reporter_contact" />
      </div>
      <Check name="consent_truth" required>Declaro que as informações são verdadeiras, até onde sei, e entendo que nada será publicado sem análise e documentação. <span className="text-gold-600">*</span></Check>
      <Check name="consent_data" required>Autorizo o tratamento destes dados para análise do relato, conforme a Política de Privacidade. <span className="text-gold-600">*</span></Check>
      <FormAlert state={state} />
      <SubmitButton>Enviar relato para análise</SubmitButton>
    </form>
  );
}
