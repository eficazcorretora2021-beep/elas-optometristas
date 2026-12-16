"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { submitMembership } from "@/app/actions/public";
import { AntiSpam, Check, Field, FormAlert, Select, SubmitButton, TextArea } from "@/components/ui/form";
import { EDUCATION, STATES } from "@/lib/constants";
import { PhotoInput } from "./PhotoInput";

const UF_OPTIONS = Object.fromEntries(STATES.map((s) => [s.uf, `${s.name} (${s.uf})`]));

/** standalone: formulário avulso (/cadastro), sem links para as páginas do site. */
export function MembershipForm({ standalone = false }: { standalone?: boolean }) {
  const base = standalone ? "/cadastro" : "";
  const [state, action] = useActionState(submitMembership, null);
  const [education, setEducation] = useState("");
  const f = state?.fields ?? {};

  if (state?.ok && state.data) {
    return (
      <div className="card space-y-5 p-6 sm:p-8">
        <p className="eyebrow">Solicitação recebida</p>
        <h2 className="text-2xl font-semibold text-navy-900">Obrigada! Sua solicitação está em análise.</h2>
        <p className="text-slate-600">
          Uma administradora vai analisar seus dados. Guarde as informações abaixo: com elas você acompanha a situação e, se aprovada, recebe seu convite individual para o WhatsApp.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-navy-900 p-4 text-cream-50">
            <p className="text-xs uppercase tracking-widest text-gold-300">Protocolo</p>
            <p className="mt-1 font-mono text-2xl tracking-wider">{state.data.protocol}</p>
          </div>
          <div className="rounded-xl bg-navy-900 p-4 text-cream-50">
            <p className="text-xs uppercase tracking-widest text-gold-300">Código de acesso</p>
            <p className="mt-1 font-mono text-2xl tracking-wider">{state.data.token}</p>
          </div>
        </div>
        <p className="text-sm text-slate-600">Tire um print desta tela. Por segurança, o código de acesso não pode ser exibido novamente.</p>
        <p className="text-sm text-slate-600">
          A entrada no grupo acontece somente por convite individual e depende da sua aceitação. Não há inclusão automática.
        </p>
        <Link href={standalone ? "/cadastro/status" : "/comunidade/status"} className="btn-navy">Acompanhar minha solicitação</Link>
      </div>
    );
  }

  return (
    <form action={action} className="card relative space-y-6 p-6 sm:p-8" encType="multipart/form-data">
      <AntiSpam />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome completo" name="full_name" required autoComplete="name" error={f.full_name} className="sm:col-span-2" />
        <Field label="Cidade" name="city" required autoComplete="address-level2" error={f.city} />
        <Select label="Estado" name="state" required options={UF_OPTIONS} error={f.state} />
        <Field label="Telefone com WhatsApp" name="phone" required type="tel" inputMode="tel" placeholder="(11) 91234-5678" autoComplete="tel" error={f.phone} hint="A região é preenchida automaticamente pelo estado." />
        <Select label="Formação" name="education" required options={EDUCATION} error={f.education} onChange={(e) => setEducation(e.target.value)} />
        {education === "outra" && <Field label="Qual formação?" name="education_other" error={f.education_other} />}
        <Field label="Instituição de ensino (opcional)" name="institution" error={f.institution} />
        <Field label="Instagram (opcional)" name="instagram" placeholder="@seuperfil" error={f.instagram} />
        <TextArea label="Apresentação pessoal (opcional)" name="bio" maxLength={1000} className="sm:col-span-2" hint="Conte um pouco sobre sua atuação." error={f.bio} />
      </div>
      <PhotoInput />
      <fieldset className="space-y-2">
        <legend className="field-label">Consentimentos</legend>
        <Check name="consent_data" required>
          Autorizo o tratamento dos meus dados pessoais pela ELAS OPTOMETRISTAS para analisar minha solicitação e administrar minha participação na comunidade. <span className="text-gold-600">*</span>
        </Check>
        <Check name="consent_privacy" required>
          Li e concordo com a <Link href={`${base}/privacidade`} target="_blank" className="font-semibold underline">Política de Privacidade</Link> e os <Link href={`${base}/termos`} target="_blank" className="font-semibold underline">Termos de Uso</Link>. <span className="text-gold-600">*</span>
        </Check>
        <Check name="consent_image">
          Autorizo, de forma independente, o uso da minha fotografia em materiais da rede. (Opcional. Sem esta autorização sua foto fica visível somente para as administradoras.)
        </Check>
        <Check name="consent_map">
          Autorizo aparecer no Mapa Nacional apenas como contagem por cidade e estado. Nenhum nome, endereço ou localização precisa é exibido. (Opcional)
        </Check>
      </fieldset>
      <FormAlert state={state} />
      <p className="text-xs text-slate-500">Seu cadastro não aparece publicamente. A entrada no grupo ocorre somente por convite individual e com a sua aceitação.</p>
      <SubmitButton>Enviar solicitação</SubmitButton>
    </form>
  );
}
