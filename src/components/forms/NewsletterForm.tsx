"use client";
import { useActionState } from "react";
import { subscribeNewsletter } from "@/app/actions/public";
import { AntiSpam, FormAlert, SubmitButton } from "@/components/ui/form";

export function NewsletterForm() {
  const [state, action] = useActionState(subscribeNewsletter, null);
  if (state?.ok) return <p className="text-sm text-gold-300">{state.message}</p>;
  return (
    <form action={action} className="relative space-y-3">
      <AntiSpam />
      <label htmlFor="nl-email" className="sr-only">Seu e-mail</label>
      <input id="nl-email" type="email" name="email" required placeholder="Seu e-mail" className="w-full rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-cream-50 placeholder:text-cream-200/50 outline-none focus:border-gold-400" />
      <label className="flex items-start gap-2 text-xs text-cream-200/70">
        <input type="checkbox" name="consent" required className="mt-0.5 accent-gold-500" />
        Autorizo o envio de novidades por e-mail. Posso cancelar quando quiser.
      </label>
      <SubmitButton className="btn-gold btn-sm">Quero receber</SubmitButton>
      {state?.error && <FormAlert state={state} />}
    </form>
  );
}
