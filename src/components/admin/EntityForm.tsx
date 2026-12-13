"use client";
import { shrinkInputFile } from "@/lib/client/shrink-image";
/* eslint-disable @next/next/no-img-element */
import { useActionState, useState } from "react";
import type { EntityDef, FieldDef } from "@/lib/entities";
import { UF_OPTS } from "@/lib/entities";
import { FormAlert, SubmitButton, type ActionState } from "@/components/ui/form";

type Props = {
  entityKey: string;
  def: Omit<EntityDef, "publicPath">;
  values: Record<string, unknown>;
  action: (prev: ActionState | null, fd: FormData) => Promise<ActionState>;
};

function toInput(f: FieldDef, v: unknown): string {
  if (v === null || v === undefined) return "";
  if (f.type === "datetime") {
    const d = new Date(String(v));
    const local = new Date(d.getTime() - 3 * 3600 * 1000); // horário de Brasília
    return local.toISOString().slice(0, 16);
  }
  if (f.type === "images" && Array.isArray(v)) return v.join("\n");
  return String(v);
}

function ImageField({ f, value }: { f: FieldDef; value: string }) {
  const [url, setUrl] = useState(value);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="h-20 w-32 overflow-hidden rounded-lg bg-cream-200">
          {(preview || url) && <img src={preview || url} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="space-y-1">
          <input type="file" name={`${f.name}__file`} accept="image/jpeg,image/png,image/webp" className="text-xs" onChange={async (e) => {
            const input = e.target;
            setNote(null);
            try {
              const file = await shrinkInputFile(input);
              setPreview(file ? URL.createObjectURL(file) : null);
            } catch {
              input.value = "";
              setPreview(null);
              setNote("Não foi possível ler esta imagem. Tente outra.");
            }
          }} />
          <p className="field-hint">{note ?? "Envie um arquivo (é reduzido antes do envio) ou cole um link abaixo."}</p>
        </div>
      </div>
      <input name={f.name} value={url} onChange={(e) => setUrl(e.target.value)} className="field-input" placeholder="https://... ou /imagens/temas/..." />
    </div>
  );
}

export function EntityForm({ entityKey, def, values, action }: Props) {
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className="card space-y-5 p-5 sm:p-6">
      <div className="grid gap-4 md:grid-cols-2">
        {def.fields.map((f) => {
          const v = toInput(f, values[f.name]);
          const label = (
            <label htmlFor={f.name} className="field-label">
              {f.label} {f.required && <span className="text-gold-600">*</span>}
            </label>
          );
          let input: React.ReactNode;
          switch (f.type) {
            case "textarea":
            case "images":
              input = <textarea id={f.name} name={f.name} defaultValue={v} rows={f.name === "body" ? 14 : 4} className="field-input" maxLength={f.max} />;
              break;
            case "select":
            case "uf":
              input = (
                <select id={f.name} name={f.name} defaultValue={v} required={f.required} className="field-input">
                  <option value="">—</option>
                  {Object.entries(f.type === "uf" ? UF_OPTS : f.options ?? {}).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              );
              break;
            case "checkbox":
              input = (
                <label className="flex items-center gap-2 rounded-lg border border-cream-200 bg-white p-3 text-sm">
                  <input type="checkbox" name={f.name} defaultChecked={values[f.name] === true} className="h-4 w-4 accent-navy-800" /> {f.label}
                </label>
              );
              break;
            case "image":
              input = <ImageField f={f} value={v} />;
              break;
            default:
              input = (
                <input
                  id={f.name}
                  name={f.name}
                  defaultValue={v}
                  required={f.required}
                  maxLength={f.max}
                  type={f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : f.type === "url" ? "url" : f.type === "phone" ? "tel" : "text"}
                  className="field-input"
                />
              );
          }
          return (
            <div key={f.name} className={f.wide || f.type === "textarea" || f.type === "images" || f.type === "image" ? "md:col-span-2" : ""}>
              {f.type !== "checkbox" && label}
              {input}
              {f.hint && <p className="field-hint">{f.hint}</p>}
            </div>
          );
        })}
      </div>
      <FormAlert state={state} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton className="btn-navy" pendingText="Salvando...">Salvar</SubmitButton>
        <a href={`/admin/conteudo/${entityKey}`} className="btn-ghost">Cancelar</a>
      </div>
    </form>
  );
}
