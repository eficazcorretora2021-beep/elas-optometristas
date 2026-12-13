"use client";
import { useActionState } from "react";
import { submitPrivacyRequest } from "@/app/actions/public";
import { AntiSpam, Field, FormAlert, Select, SubmitButton, TextArea } from "@/components/ui/form";

export function PrivacyForm() {
  const [state, action] = useActionState(submitPrivacyRequest, null);
  const f = state?.fields ?? {};
  if (state?.ok) return <div className="card p-8 text-center font-display text-xl text-navy-900">{state.message}</div>;
  return (
    <form action={action} className="card relative space-y-4 p-6 sm:p-8">
      <AntiSpam />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome completo" name="name" required error={f.name} />
        <Field label="E-mail ou telefone" name="contact" required error={f.contact} />
        <Select label="O que você deseja?" name="request_type" required error={f.request_type} options={{ acesso: "Acessar meus dados", correcao: "Corrigir meus dados", exclusao: "Excluir meus dados", revogacao: "Revogar um consentimento", outro: "Outro" }} />
        <Field label="Protocolo de cadastro (se tiver)" name="protocol" placeholder="EO-XXXXXXXX" />
      </div>
      <TextArea label="Detalhes" name="details" rows={4} maxLength={3000} />
      <p className="text-xs text-slate-500">Para sua segurança, podemos pedir confirmação de identidade antes de atender.</p>
      <FormAlert state={state} />
      <SubmitButton>Enviar solicitação</SubmitButton>
    </form>
  );
}
