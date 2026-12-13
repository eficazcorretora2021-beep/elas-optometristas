"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "../auth-actions";
import { AntiSpam, Field, FormAlert, SubmitButton } from "@/components/ui/form";
import { Logo } from "@/components/Logo";

export default function LoginPage() {
  const [state, action] = useActionState(signIn, null);
  return (
    <div className="hero-bg flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center"><Logo tone="light" /></div>
        <form action={action} className="card relative space-y-4 p-6">
          <AntiSpam />
          <h1 className="text-2xl font-semibold text-navy-900">Área administrativa</h1>
          <Field label="E-mail" name="email" type="email" required autoComplete="username" />
          <Field label="Senha" name="password" type="password" required autoComplete="current-password" />
          <FormAlert state={state} />
          <SubmitButton className="btn-navy w-full" pendingText="Entrando...">Entrar</SubmitButton>
          <Link href="/admin/recuperar-senha" className="block text-center text-sm text-gold-700 hover:underline">Esqueci minha senha</Link>
        </form>
        <Link href="/" className="mt-4 block text-center text-sm text-cream-200/80 hover:text-gold-300">← Voltar ao site</Link>
      </div>
    </div>
  );
}
