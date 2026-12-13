"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

export type ActionState = { ok?: boolean; error?: string; message?: string; fields?: Record<string, string>; data?: Record<string, string> };

/** Campos invisíveis contra robôs: armadilha + horário de início. */
export function AntiSpam() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const input = ref.current;
    const form = input?.form;
    if (!input || !form) return;
    // Tempo (ms) entre o formulário aparecer e ser enviado. Medido no próprio
    // navegador, para não depender do relógio do aparelho estar certo. O React
    // limpa o formulário depois de cada envio, por isso o valor é posto na hora.
    const shownAt = performance.now();
    const onFormData = (e: FormDataEvent) =>
      e.formData.set("form_ts", String(Math.round(performance.now() - shownAt)));
    form.addEventListener("formdata", onFormData);
    return () => form.removeEventListener("formdata", onFormData);
  }, []);
  return (
    <>
      <input ref={ref} type="hidden" name="form_ts" defaultValue="" />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Não preencha este campo
          <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
    </>
  );
}

export function SubmitButton({ children, className = "btn-gold", pendingText = "Enviando..." }: { children: ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormAlert({ state }: { state: ActionState | null | undefined }) {
  if (!state) return null;
  if (state.error)
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        {state.error}
      </div>
    );
  if (state.ok && state.message)
    return (
      <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        {state.message}
      </div>
    );
  return null;
}

type FieldProps = {
  label: string;
  name: string;
  hint?: string;
  required?: boolean;
  error?: string;
  className?: string;
};

export function Field({ label, name, hint, required, error, className, ...rest }: FieldProps & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label} {required && <span className="text-gold-600">*</span>}
      </label>
      <input id={name} name={name} required={required} className="field-input" aria-invalid={!!error} {...rest} />
      {hint && <p className="field-hint">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function TextArea({ label, name, hint, required, error, className, ...rest }: FieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label} {required && <span className="text-gold-600">*</span>}
      </label>
      <textarea id={name} name={name} required={required} rows={4} className="field-input" aria-invalid={!!error} {...rest} />
      {hint && <p className="field-hint">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function Select({
  label, name, hint, required, error, className, options, placeholder, ...rest
}: FieldProps & React.SelectHTMLAttributes<HTMLSelectElement> & { options: Record<string, string> | string[]; placeholder?: string }) {
  const entries = Array.isArray(options) ? options.map((o) => [o, o]) : Object.entries(options);
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label} {required && <span className="text-gold-600">*</span>}
      </label>
      <select id={name} name={name} required={required} className="field-input" aria-invalid={!!error} {...rest}>
        <option value="">{placeholder ?? "Selecione"}</option>
        {entries.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {hint && <p className="field-hint">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function Check({ name, children, required, defaultChecked }: { name: string; children: ReactNode; required?: boolean; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-cream-200 bg-white p-3 text-sm leading-snug">
      <input type="checkbox" name={name} required={required} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 shrink-0 accent-navy-800" />
      <span>{children}</span>
    </label>
  );
}
