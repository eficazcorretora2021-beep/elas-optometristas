"use client";
import { useActionState } from "react";
import { verifyMfa } from "../../auth-actions";
import { Field, FormAlert, SubmitButton } from "@/components/ui/form";

export default function MfaPage() {
  const [state, action] = useActionState(verifyMfa, null);
  return (
    <div className="hero-bg flex min-h-screen items-center justify-center px-4">
      <form action={action} className="card w-full max-w-sm space-y-4 p-6">
        <h1 className="text-2xl font-semibold text-navy-900">Verificação em duas etapas</h1>
        <p className="text-sm text-slate-600">Digite o código de 6 dígitos do seu aplicativo autenticador.</p>
        <Field label="Código" name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
        <FormAlert state={state} />
        <SubmitButton className="btn-navy w-full" pendingText="Verificando...">Verificar</SubmitButton>
      </form>
    </div>
  );
}
