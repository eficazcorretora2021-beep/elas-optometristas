"use client";
import Link from "next/link";
import { useActionState } from "react";
import { requestReset } from "../auth-actions";
import { AntiSpam, Field, FormAlert, SubmitButton } from "@/components/ui/form";

export default function ResetPage() {
  const [state, action] = useActionState(requestReset, null);
  return (
    <div className="hero-bg flex min-h-screen items-center justify-center px-4">
      <form action={action} className="card relative w-full max-w-sm space-y-4 p-6">
        <AntiSpam />
        <h1 className="text-2xl font-semibold text-navy-900">Recuperar senha</h1>
        <p className="text-sm text-slate-600">Enviaremos um link para você criar uma nova senha.</p>
        <Field label="E-mail" name="email" type="email" required />
        <FormAlert state={state} />
        <SubmitButton className="btn-navy w-full">Enviar link</SubmitButton>
        <Link href="/admin/login" className="block text-center text-sm text-gold-700">Voltar ao login</Link>
      </form>
    </div>
  );
}
