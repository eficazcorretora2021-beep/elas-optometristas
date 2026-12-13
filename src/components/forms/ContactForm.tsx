"use client";
import { useActionState } from "react";
import { submitContact } from "@/app/actions/public";
import { AntiSpam, Field, FormAlert, Select, SubmitButton, TextArea } from "@/components/ui/form";

export function ContactForm({ defaultKind = "contato", defaultSubject }: { defaultKind?: "contato" | "sugestao"; defaultSubject?: string }) {
  const [state, action] = useActionState(submitContact, null);
  const f = state?.fields ?? {};
  if (state?.ok) return <div className="card p-8 text-center font-display text-xl text-navy-900">{state.message}</div>;
  return (
    <form action={action} className="card relative space-y-4 p-6 sm:p-8">
      <AntiSpam />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" name="name" required error={f.name} />
        <Select label="Tipo" name="kind" options={{ contato: "Contato", sugestao: "Sugestão" }} defaultValue={defaultKind} />
        <Field label="E-mail" name="email" type="email" error={f.email} />
        <Field label="Telefone" name="phone" type="tel" error={f.phone} />
      </div>
      <Field label="Assunto" name="subject" required defaultValue={defaultSubject} error={f.subject} />
      <TextArea label="Mensagem" name="message" required rows={5} maxLength={4000} error={f.message} />
      <p className="text-xs text-slate-500">Usamos seus dados apenas para responder a esta mensagem.</p>
      <FormAlert state={state} />
      <SubmitButton>Enviar mensagem</SubmitButton>
    </form>
  );
}
