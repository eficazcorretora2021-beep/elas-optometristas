"use client";
import { useActionState, useState } from "react";
import { saveTheme } from "@/app/admin/actions";
import { FormAlert, SubmitButton } from "@/components/ui/form";
import { THEME_PRESETS, checkTheme, themeVars, type Theme } from "@/lib/theme";

const FIELDS: { key: keyof Theme; label: string; hint: string }[] = [
  { key: "principal", label: "Cor principal", hint: "Topo, rodapé, títulos e botões escuros. Use uma cor escura." },
  { key: "destaque", label: "Cor de destaque", hint: "Botões, detalhes e etiquetas. Use uma cor média ou clara." },
  { key: "fundo", label: "Cor de fundo", hint: "Fundo das páginas. Use uma cor bem clara." },
];

export function ThemeForm({ current }: { current: Theme }) {
  const [state, action] = useActionState(saveTheme, null);
  const [t, setT] = useState<Theme>(current);
  const problem = checkTheme(t);
  const v = themeVars(t);

  return (
    <form action={action} className="card space-y-4 p-5">
      <div>
        <h2 className="text-lg font-semibold text-navy-900">Cores do site</h2>
        <p className="text-sm text-slate-600">
          Escolha um tema pronto ou ajuste cada cor. A prévia ao lado mostra como fica. Depois clique em Salvar cores e atualize o site.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {THEME_PRESETS.map((p) => (
          <button key={p.name} type="button" onClick={() => setT(p.theme)} className="flex items-center gap-2 rounded-full border border-cream-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 hover:border-gold-500">
            <span className="flex">
              {[p.theme.principal, p.theme.destaque, p.theme.fundo].map((c) => (
                <span key={c} className="-ml-1 h-4 w-4 rounded-full border border-white first:ml-0" style={{ background: c }} />
              ))}
            </span>
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="field-label" htmlFor={`tema-${f.key}`}>{f.label}</label>
              <div className="flex items-center gap-3">
                <input
                  id={`tema-${f.key}`}
                  type="color"
                  name={f.key}
                  value={t[f.key]}
                  onChange={(e) => setT({ ...t, [f.key]: e.target.value })}
                  className="h-10 w-16 cursor-pointer rounded border border-cream-200 bg-white p-1"
                />
                <code className="text-xs text-slate-500">{t[f.key]}</code>
              </div>
              <p className="field-hint">{f.hint}</p>
            </div>
          ))}
        </div>

        {/* Prévia com as cores escolhidas */}
        <div className="overflow-hidden rounded-xl border border-cream-200 text-sm" style={{ background: v["--color-cream-50"] }} aria-label="Prévia das cores">
          <div className="flex items-center justify-between px-4 py-3" style={{ background: v["--color-navy-900"], color: v["--color-cream-50"] }}>
            <span className="font-display text-base">ELAS <span style={{ color: v["--color-gold-300"] }}>OPTOMETRISTAS</span></span>
            <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: v["--color-gold-500"], color: v["--color-navy-950"] }}>Faça parte</span>
          </div>
          <div className="space-y-3 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: v["--color-gold-600"] }}>Prévia</p>
            <p className="font-display text-xl" style={{ color: v["--color-navy-900"] }}>Uma visão. Muitas mulheres.</p>
            <div className="rounded-xl border bg-white p-3" style={{ borderColor: v["--color-cream-200"] }}>
              <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: v["--color-gold-100"], color: v["--color-gold-700"] }}>ETIQUETA</span>
              <p className="mt-2 text-slate-600">Exemplo de cartão de conteúdo.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full px-3 py-1.5 text-xs font-semibold" style={{ background: v["--color-gold-500"], color: v["--color-navy-950"] }}>Botão destaque</span>
              <span className="rounded-full px-3 py-1.5 text-xs font-semibold" style={{ background: v["--color-navy-900"], color: v["--color-cream-50"] }}>Botão principal</span>
              <span className="rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: v["--color-gold-500"], color: v["--color-navy-900"] }}>Contorno</span>
            </div>
          </div>
          <div className="px-4 py-2 text-xs" style={{ background: v["--color-navy-950"], color: v["--color-cream-100"] }}>Rodapé</div>
        </div>
      </div>

      {problem && <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{problem}</p>}
      <FormAlert state={state} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton className="btn-navy btn-sm" pendingText="Salvando...">Salvar cores</SubmitButton>
        <button type="submit" name="reset" value="1" className="btn-ghost btn-sm">Voltar às cores originais</button>
      </div>
    </form>
  );
}
