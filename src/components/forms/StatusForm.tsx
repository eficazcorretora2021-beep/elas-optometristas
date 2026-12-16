"use client";
import { useActionState } from "react";
import { checkMembershipStatus } from "@/app/actions/public";
import { AntiSpam, Field, FormAlert, SubmitButton } from "@/components/ui/form";
import { REQUEST_STATUS } from "@/lib/constants";

export function StatusForm() {
  const [state, action] = useActionState(checkMembershipStatus, null);
  const d = state?.ok ? state.data : undefined;
  return (
    <div className="space-y-6">
      <form action={action} className="card relative grid gap-4 p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <AntiSpam />
        <Field label="Protocolo" name="protocol" required placeholder="EO-XXXXXXXX" autoCapitalize="characters" />
        <Field label="Código de acesso" name="token" required autoCapitalize="characters" autoComplete="off" />
        <SubmitButton className="btn-navy" pendingText="Consultando...">Consultar</SubmitButton>
      </form>
      {state?.error && <FormAlert state={state} />}
      {d && (
        <div className="card space-y-4 p-6" role="status">
          <p className="eyebrow">Situação</p>
          <h2 className="text-2xl font-semibold text-navy-900">{REQUEST_STATUS[d.status] ?? d.status}</h2>
          {d.status === "aguardando" && <p className="text-slate-600">Olá, {d.first_name}! Sua solicitação está na fila de análise. Volte em alguns dias.</p>}
          {d.status === "aprovada" && (
            <>
              <p className="text-slate-700">Parabéns, {d.first_name}! Seu ingresso foi aprovado. Seja muito bem-vinda à ELAS OPTOMETRISTAS.</p>
              {d.message && <p className="whitespace-pre-line rounded-lg bg-cream-100 p-3 text-sm text-slate-700">{d.message}</p>}
              {d.invite_link ? (
                <div className="space-y-2">
                  <a href={d.invite_link} target="_blank" rel="noopener noreferrer" className="btn-gold">Abrir meu convite do WhatsApp</a>
                  <p className="text-xs text-slate-500">O convite é individual. A entrada só acontece se você aceitar.</p>
                </div>
              ) : (
                <p className="text-sm text-slate-600">Uma administradora vai enviar o seu convite individual pelo WhatsApp informado no cadastro.</p>
              )}
            </>
          )}
          {d.status === "recusada" && <p className="text-slate-700">{d.message}</p>}
          {d.status === "info_solicitada" && (
            <>
              <p className="text-slate-700">A equipe precisa de mais informações para concluir a análise:</p>
              {d.message && <p className="whitespace-pre-line rounded-lg bg-cream-100 p-3 text-sm text-slate-700">{d.message}</p>}
              <p className="text-sm text-slate-600">Responda pela página de contato informando seu protocolo.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
