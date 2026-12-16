"use client";
import { useActionState } from "react";
import { addCorretoraMember, saveCorretoraDados } from "@/app/admin/corretora-actions";
import { FormAlert, SubmitButton } from "@/components/ui/form";

type Dados = { whatsapp_corretora?: string; nome?: string; cnpj?: string; susep?: string; email?: string };

export function CorretoraDadosForm({ values }: { values: Dados }) {
  const [state, action] = useActionState(saveCorretoraDados, null);
  const field = (name: keyof Dados, label: string, hint?: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      <input id={name} name={name} defaultValue={values[name] ?? ""} className="field-input" {...extra} />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
  return (
    <form action={action} className="card space-y-4 p-5">
      <h2 className="text-lg font-semibold text-navy-900">WhatsApp oficial e dados da corretora</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("whatsapp_corretora", "WhatsApp oficial da corretora (WHATSAPP_CORRETORA)", "Com DDD. É para este número que as interessadas enviam a solicitação. Pode trocar a qualquer momento.", { inputMode: "tel", placeholder: "(81) 98765-4321" })}
        {field("nome", "Nome da corretora", "Aparece no site como responsável pela intermediação.", { placeholder: "Eficaz Corretora de Seguros" })}
        {field("susep", "Registro SUSEP", "Aparece no site para dar transparência.")}
        {field("cnpj", "CNPJ da corretora")}
        {field("email", "E-mail para pedidos de privacidade (LGPD)", undefined, { type: "email" })}
      </div>
      <FormAlert state={state} />
      <SubmitButton className="btn-navy btn-sm" pendingText="Salvando...">Salvar</SubmitButton>
    </form>
  );
}

export function CorretoraMemberForm() {
  const [state, action] = useActionState(addCorretoraMember, null);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <div className="min-w-64 flex-1">
        <label htmlFor="member-email" className="field-label">E-mail de quem vai atender as cotações</label>
        <input id="member-email" name="email" type="email" required className="field-input" />
      </div>
      <SubmitButton className="btn-navy btn-sm" pendingText="Autorizando...">Autorizar</SubmitButton>
      <div className="w-full"><FormAlert state={state} /></div>
    </form>
  );
}
