"use client";
import { useActionState, useState } from "react";
import { submitTestimonial } from "@/app/actions/public";
import { AntiSpam, Check, Field, FormAlert, Select, SubmitButton, TextArea } from "@/components/ui/form";
import { STATES } from "@/lib/constants";
import { PhotoInput } from "./PhotoInput";

const UF_OPTIONS = Object.fromEntries(STATES.map((s) => [s.uf, `${s.name} (${s.uf})`]));

export function TestimonialForm() {
  const [state, action] = useActionState(submitTestimonial, null);
  const [img, setImg] = useState(false);
  const f = state?.fields ?? {};
  if (state?.ok) {
    return (
      <div className="card space-y-3 p-8 text-center">
        <p className="eyebrow">Obrigada por compartilhar</p>
        <p className="font-display text-2xl text-navy-900">{state.message}</p>
      </div>
    );
  }
  return (
    <form action={action} className="card relative space-y-6 p-6 sm:p-8">
      <AntiSpam />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" name="name" required error={f.name} />
        <Field label="Título da história" name="title" required error={f.title} />
        <Field label="Cidade" name="city" error={f.city} />
        <Select label="Estado" name="state" options={UF_OPTIONS} error={f.state} />
        <Field label="Formação" name="education" error={f.education} />
        <Field label="Tempo de experiência" name="experience" placeholder="Ex.: 8 anos" error={f.experience} />
        <Field label="Instagram" name="instagram" placeholder="@seuperfil" error={f.instagram} />
        <Field label="Telefone (opcional)" name="phone" type="tel" error={f.phone} />
        <TextArea label="Sua história" name="story" required rows={7} maxLength={6000} className="sm:col-span-2" error={f.story} />
        <TextArea label="Aprendizados" name="learnings" rows={3} maxLength={2000} className="sm:col-span-2" error={f.learnings} />
        <TextArea label="Mensagem inspiradora" name="message" rows={2} maxLength={600} className="sm:col-span-2" error={f.message} />
      </div>
      <div className="space-y-2">
        <Check name="consent_publication" required>Autorizo a publicação desta história no site após aprovação da moderação. <span className="text-gold-600">*</span></Check>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-cream-200 bg-white p-3 text-sm">
          <input type="checkbox" name="consent_image" className="mt-0.5 h-4 w-4 accent-navy-800" onChange={(e) => setImg(e.target.checked)} />
          <span>Autorizo, de forma independente, a publicação da minha fotografia junto da história.</span>
        </label>
        <Check name="phone_public">Autorizo exibir meu telefone junto da história.</Check>
      </div>
      {img && <PhotoInput label="Sua fotografia" />}
      <FormAlert state={state} />
      <SubmitButton>Enviar minha história</SubmitButton>
    </form>
  );
}
