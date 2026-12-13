"use client";
import { useActionState } from "react";
import { submitOpportunity } from "@/app/actions/public";
import { AntiSpam, Check, Field, FormAlert, Select, SubmitButton, TextArea } from "@/components/ui/form";
import { JOB_TYPES, ORIGINS, SERVICE_TYPES, STATES } from "@/lib/constants";

const UF_OPTIONS = Object.fromEntries(STATES.map((s) => [s.uf, `${s.name} (${s.uf})`]));

export function OpportunityForm() {
  const [state, action] = useActionState(submitOpportunity, null);
  const f = state?.fields ?? {};
  if (state?.ok) {
    return (
      <div className="card space-y-3 p-8 text-center">
        <p className="eyebrow">Enviada</p>
        <p className="font-display text-2xl text-navy-900">{state.message}</p>
        <button type="button" onClick={() => window.location.reload()} className="btn-outline mx-auto">Enviar outra</button>
      </div>
    );
  }
  return (
    <form action={action} className="card relative space-y-6 p-6 sm:p-8">
      <AntiSpam />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título da oportunidade" name="title" required className="sm:col-span-2" placeholder="Ex.: Diária para exames em ótica no centro" error={f.title} />
        <Select label="Tipo de vaga" name="job_type" required options={JOB_TYPES} error={f.job_type} />
        <Select label="Tipo de atendimento" name="service_type" options={SERVICE_TYPES} error={f.service_type} />
        <Field label="Cidade" name="city" required error={f.city} />
        <Select label="Estado" name="state" required options={UF_OPTIONS} error={f.state} />
        <Field label="Endereço ou local de referência" name="address_ref" className="sm:col-span-2" hint="Evite endereços residenciais." error={f.address_ref} />
        <Field label="Nome do contratante" name="contractor_name" error={f.contractor_name} />
        <Field label="Remuneração" name="pay" placeholder="Ex.: R$ 350 a diária" error={f.pay} />
        <Field label="Data de início" name="date_start" type="date" error={f.date_start} />
        <Field label="Data final" name="date_end" type="date" hint="A oportunidade sai do mural após esta data (ou 30 dias)." error={f.date_end} />
        <Field label="Horário" name="schedule" placeholder="Ex.: 9h às 18h" error={f.schedule} />
        <Select label="Origem da informação" name="origin" required options={ORIGINS} error={f.origin} />
        <Field label="Telefone" name="phone" type="tel" inputMode="tel" error={f.phone} />
        <Field label="WhatsApp" name="whatsapp" type="tel" inputMode="tel" error={f.whatsapp} />
        <TextArea label="Descrição" name="description" className="sm:col-span-2" maxLength={4000} error={f.description} />
        <TextArea label="Observações" name="notes" className="sm:col-span-2" rows={2} maxLength={1000} error={f.notes} />
      </div>
      <div className="space-y-2">
        <Check name="contact_public">Autorizo divulgar publicamente o telefone/WhatsApp acima para contato.</Check>
        <Check name="urgent">Esta oportunidade é urgente.</Check>
      </div>
      <fieldset className="grid gap-4 rounded-xl bg-cream-100 p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold text-navy-900">Seus dados (não são publicados)</legend>
        <Field label="Seu nome" name="submitter_name" />
        <Field label="Seu e-mail ou telefone" name="submitter_contact" hint="Para a equipe confirmar a vaga, se necessário." />
      </fieldset>
      <Check name="consent_terms" required>
        Declaro que as informações são verdadeiras e, se compartilhei uma vaga de terceiros, que ela foi divulgada publicamente na origem. <span className="text-gold-600">*</span>
      </Check>
      <FormAlert state={state} />
      <SubmitButton>Enviar para aprovação</SubmitButton>
    </form>
  );
}
