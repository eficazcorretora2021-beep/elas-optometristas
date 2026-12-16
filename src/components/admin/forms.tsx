"use client";
import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient as createBrowserSupabase } from "@/lib/supabase/client";
import { shrinkImage, shrinkInputFile } from "@/lib/client/shrink-image";

function alertBadFile(input: HTMLInputElement) {
  input.setCustomValidity("Não foi possível ler esta imagem. Tente outra.");
  input.reportValidity();
  input.addEventListener("change", () => input.setCustomValidity(""), { once: true });
}
import { uploadImageAction, saveWhatsappAdmin, inviteTeamMember, saveSettings, setBuiltinImage, resetBuiltinImage, createPreviewLink, revokePreviewLink } from "@/app/admin/actions";
import { FormAlert, SubmitButton, type ActionState } from "@/components/ui/form";
import { ROLES } from "@/lib/constants";

export function UploadImageForm() {
  const [state, action] = useActionState(uploadImageAction, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <h2 className="text-lg font-semibold text-navy-900">Enviar imagem</h2>
      <div className="flex flex-wrap gap-2">
        <input
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="text-sm"
          onChange={(e) => {
            const input = e.target;
            shrinkInputFile(input).catch(() => {
              input.value = "";
              alertBadFile(input);
            });
          }}
        />
        <select name="folder" className="field-input w-44">
          {["geral", "noticias", "cursos", "fornecedores", "eventos"].map((f) => <option key={f}>{f}</option>)}
        </select>
        <SubmitButton className="btn-navy btn-sm">Enviar</SubmitButton>
      </div>
      <p className="field-hint">JPG, PNG ou WEBP. A imagem é reduzida antes do envio. Use apenas imagens próprias ou com autorização de uso.</p>
      <FormAlert state={state} />
      {state?.data?.url && <input readOnly value={state.data.url} className="field-input font-mono text-xs" onFocus={(e) => e.target.select()} />}
    </form>
  );
}

export function WhatsappAdminForm({ a }: { a?: { id: string; name: string; phone: string; notes: string | null; active: boolean } }) {
  const [state, action] = useActionState(saveWhatsappAdmin, null);
  return (
    <form action={action} className="grid gap-2 sm:grid-cols-[1fr_180px_1fr_auto_auto] sm:items-center">
      {a && <input type="hidden" name="id" value={a.id} />}
      <input name="name" defaultValue={a?.name} placeholder="Nome" className="field-input" required />
      <input name="phone" defaultValue={a?.phone} placeholder="Telefone" className="field-input" required />
      <input name="notes" defaultValue={a?.notes ?? ""} placeholder="Observações" className="field-input" />
      <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={a ? a.active : true} className="accent-navy-800" /> Ativa</label>
      <SubmitButton className="btn-navy btn-sm" pendingText="...">{a ? "Salvar" : "Adicionar"}</SubmitButton>
      {state?.error && <p className="text-xs text-red-700 sm:col-span-5">{state.error}</p>}
      {state?.ok && <p className="text-xs text-emerald-700 sm:col-span-5">{state.message}</p>}
    </form>
  );
}

export function InviteForm() {
  const [state, action] = useActionState(inviteTeamMember, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <h2 className="text-lg font-semibold text-navy-900">Convidar pessoa para o painel</h2>
      <div className="grid gap-2 sm:grid-cols-3">
        <input name="full_name" placeholder="Nome" className="field-input" />
        <input name="email" type="email" placeholder="E-mail" className="field-input" required />
        <select name="role" className="field-input" required>
          <option value="">Função</option>
          {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
      <FormAlert state={state} />
      <SubmitButton className="btn-navy btn-sm">Enviar convite por e-mail</SubmitButton>
    </form>
  );
}

export function SettingsForm({ section, title, fields, values }: { section: string; title: string; fields: { name: string; label: string; textarea?: boolean; hint?: string }[]; values: Record<string, string> }) {
  const [state, action] = useActionState(saveSettings, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <input type="hidden" name="key" value={section} />
      <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className={f.textarea ? "md:col-span-2" : ""}>
            <label className="field-label" htmlFor={`${section}-${f.name}`}>{f.label}</label>
            {f.textarea ? (
              <textarea id={`${section}-${f.name}`} name={f.name} defaultValue={values[f.name] ?? ""} rows={3} className="field-input" />
            ) : (
              <input id={`${section}-${f.name}`} name={f.name} defaultValue={values[f.name] ?? ""} className="field-input" />
            )}
            {f.hint && <p className="field-hint">{f.hint}</p>}
          </div>
        ))}
      </div>
      <FormAlert state={state} />
      <SubmitButton className="btn-navy btn-sm">Salvar</SubmitButton>
    </form>
  );
}

export function FeaturesForm({ features, values }: { features: Record<string, { title: string; description: string }>; values: Record<string, boolean> }) {
  const [state, action] = useActionState(saveSettings, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <input type="hidden" name="key" value="recursos" />
      <h2 className="text-lg font-semibold text-navy-900">Áreas com ativação gradual</h2>
      <div className="grid gap-2 md:grid-cols-2">
        {Object.entries(features).map(([k, f]) => (
          <label key={k} className="flex items-start gap-3 rounded-lg border border-cream-200 bg-white p-3 text-sm">
            <input type="hidden" name="recursos_keys" value={k} />
            <input type="checkbox" name={`r_${k}`} defaultChecked={values[k] === true} className="mt-0.5 h-4 w-4 accent-navy-800" />
            <span><strong>{f.title}</strong><br /><span className="text-slate-500">{f.description}</span></span>
          </label>
        ))}
      </div>
      <FormAlert state={state} />
      <SubmitButton className="btn-navy btn-sm">Salvar</SubmitButton>
    </form>
  );
}

/** Cartão de uma ilustração padrão do site, com troca e volta ao original. */
export function BuiltinImageCard({ path, label, current, overridden, canEdit }: { path: string; label: string; current: string; overridden: boolean; canEdit: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<ActionState | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // O arquivo vai do navegador direto para o armazenamento do Supabase (com a sessão
  // da administradora). O servidor do site só recebe o endereço, então não gasta CPU.
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem("file") as HTMLInputElement;
    const original = input.files?.[0];
    if (!original) {
      setState({ error: "Primeiro clique em Escolher arquivo e selecione a nova imagem." });
      return;
    }
    setBusy(true);
    setState(null);
    try {
      let file: File;
      try {
        file = await shrinkImage(original, 1600);
      } catch {
        setState({ error: "Não foi possível ler esta imagem. Use uma foto JPG, PNG ou WEBP." });
        return;
      }
      const ext = file.type === "image/webp" ? "webp" : file.type === "image/png" ? "png" : "jpg";
      const name = `site/${crypto.randomUUID()}.${ext}`;
      const supabase = createBrowserSupabase();
      const { error } = await supabase.storage.from("public-images").upload(name, file, { contentType: file.type });
      if (error) {
        setState({ error: "Falha ao enviar a imagem: " + error.message + ". Saia do painel, entre de novo e tente outra vez." });
        return;
      }
      const url = supabase.storage.from("public-images").getPublicUrl(name).data.publicUrl;
      const r = await setBuiltinImage(path, url);
      setState(r);
      if (r.ok) {
        setPreview(url);
        form.reset();
        router.refresh();
      }
    } catch (err) {
      setState({ error: "Algo deu errado ao trocar a imagem. Tente de novo. (" + String(err) + ")" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <figure className="card flex flex-col overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={preview ?? current} alt="" className="aspect-video w-full bg-navy-900 object-contain" />
      <figcaption className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-sm font-semibold text-navy-900">{label}</p>
        <p className="text-xs text-slate-500">{preview || overridden ? "Usando a sua imagem" : "Ilustração original"}</p>
        {canEdit && (
          <>
            <form onSubmit={onSubmit} className="space-y-2">
              <input type="file" name="file" accept="image/jpeg,image/png,image/webp" className="w-full text-xs" />
              <button type="submit" className="btn-navy btn-sm w-full" disabled={busy}>
                {busy ? "Enviando..." : "Substituir"}
              </button>
              <FormAlert state={state} />
            </form>
            {(overridden || preview) && (
              <form action={resetBuiltinImage} onSubmit={() => { setPreview(null); setState(null); }}>
                <input type="hidden" name="path" value={path} />
                <button className="btn-ghost btn-sm w-full">Voltar ao original</button>
              </form>
            )}
          </>
        )}
      </figcaption>
    </figure>
  );
}

/** Lançamento do site: enquanto desligado, o formulário avulso /cadastro não mostra link para o site. */
export function LaunchForm({ on }: { on: boolean }) {
  const [state, action] = useActionState(saveSettings, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <input type="hidden" name="key" value="lancamento" />
      <h2 className="text-lg font-semibold text-navy-900">Lançamento do site</h2>
      <p className="text-sm text-slate-600">
        {on
          ? "O site está ABERTO para todas as pessoas."
          : "O site está FECHADO: quem abrir qualquer página vê apenas \u201cEm breve\u201d. Só o formulário /cadastro funciona. Você, logada no painel, continua vendo o site completo."}
      </p>
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-cream-200 bg-white p-3 text-sm">
        <input type="checkbox" name="mostrar_site" value="sim" defaultChecked={on} className="mt-0.5 h-4 w-4 accent-navy-800" />
        <span>
          <strong>Lançar o site:</strong> abrir o site para todas as pessoas e mostrar o link do site no formulário de cadastro
        </span>
      </label>
      <FormAlert state={state} />
      <SubmitButton className="btn-navy btn-sm">Salvar</SubmitButton>
    </form>
  );
}

/** Link secreto de prévia (Configurações → Lançamento do site). */
export function PreviewLinkForm({ active, createdAt }: { active: boolean; createdAt?: string }) {
  const [state, setState] = useState<ActionState | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const link = state?.data?.link;
  async function run(fn: () => Promise<ActionState>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setCopied(false);
    try {
      setState(await fn());
      router.refresh();
    } catch {
      setState({ error: "Não foi possível concluir. Tente de novo." });
    } finally {
      setBusy(false);
    }
  }
  const whatsText = link
    ? `Oi! Este é o link para ver o site da ELAS OPTOMETRISTAS antes do lançamento. Abra no seu celular. Por favor, não repasse: quem abrir este link vê o site. ${link}`
    : "";
  return (
    <div className="card space-y-3 p-5">
      <h2 className="text-lg font-semibold text-navy-900">Link de prévia (ver o site antes do lançamento)</h2>
      <p className="text-sm text-slate-600">
        Quem abrir este link no celular ou computador passa a ver o site completo nesse aparelho, sem precisar entrar no painel.
        Envie só para quem pode ver o site antes do lançamento e peça para não repassar.
      </p>
      <p className="text-sm">
        {active
          ? <>Situação: <strong className="text-emerald-800">link ligado</strong>{createdAt ? ` (criado em ${new Date(createdAt).toLocaleDateString("pt-BR")})` : ""}.</>
          : <>Situação: <strong>nenhum link ligado</strong>.</>}
      </p>
      {link && (
        <div className="space-y-2 rounded-lg border border-gold-300 bg-cream-50 p-3 text-sm">
          <p className="font-semibold text-navy-900">Seu link (aparece só agora, copie e guarde):</p>
          <p className="break-all font-mono text-xs">{link}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-navy btn-sm" onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))}>
              {copied ? "Copiado!" : "Copiar link"}
            </button>
            <a className="btn-outline btn-sm" href={`https://wa.me/?text=${encodeURIComponent(whatsText)}`} target="_blank" rel="noopener noreferrer">
              Enviar pelo WhatsApp
            </a>
          </div>
        </div>
      )}
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state?.ok && state.message && <p role="status" className="text-sm text-emerald-800">{state.message}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          className="btn-navy btn-sm"
          onClick={() => run(createPreviewLink, active ? "Gerar um link novo desliga o link antigo: quem usava o antigo volta a ver \u201cEm breve\u201d até abrir o novo. Continuar?" : undefined)}
        >
          {active ? "Gerar link novo" : "Gerar link de prévia"}
        </button>
        {active && (
          <button type="button" disabled={busy} className="btn-outline btn-sm" onClick={() => run(revokePreviewLink, "Desligar o link? Todos os aparelhos que usavam o link voltam a ver \u201cEm breve\u201d.")}>
            Desligar link
          </button>
        )}
      </div>
    </div>
  );
}

/** Aprovação do ELAS PROTEGIDAS (Configurações). */
export function ProtegidasPublishForm({ on }: { on: boolean }) {
  const [state, action] = useActionState(saveSettings, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <input type="hidden" name="key" value="elas_protegidas" />
      <h2 className="text-lg font-semibold text-navy-900">ELAS PROTEGIDAS (seguros)</h2>
      <p className="text-sm text-slate-600">
        {on
          ? "Aprovado: aparece no menu do site e qualquer visitante pode abrir."
          : "Em teste: só quem está logada no painel consegue abrir o endereço /elas-protegidas. Não aparece no menu."}
      </p>
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-cream-200 bg-white p-3 text-sm">
        <input type="checkbox" name="publicado" value="sim" defaultChecked={on} className="mt-0.5 h-4 w-4 accent-navy-800" />
        <span><strong>Publicar o ELAS PROTEGIDAS</strong> no menu do site</span>
      </label>
      <FormAlert state={state} />
      <SubmitButton className="btn-navy btn-sm">Salvar</SubmitButton>
    </form>
  );
}
