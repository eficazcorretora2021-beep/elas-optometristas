"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { submitInsuranceRequest } from "@/app/actions/protegidas";
import { STATES } from "@/lib/constants";
import {
  CONTACT_TIMES,
  EQUIPMENT_TYPES,
  formatAnswer,
  isShown,
  modalityBySlug,
  validateAnswers,
  type Answers,
  type Equipment,
  type Question,
} from "@/lib/protegidas";

const STEP_TITLES = ["Sobre o seguro", "Seus dados", "Resumo e envio"];
const EMPTY_EQUIPMENT: Equipment = { tipo: "", marca: "", modelo: "", ano: "", valor: "", nota: "" };

type Contact = Record<"full_name" | "phone" | "email" | "cep" | "street" | "number" | "complement" | "district" | "city" | "state" | "contact_time", string>;
const EMPTY_CONTACT: Contact = { full_name: "", phone: "", email: "", cep: "", street: "", number: "", complement: "", district: "", city: "", state: "", contact_time: "" };

function checkContact(c: Contact) {
  const f: Record<string, string> = {};
  if (c.full_name.trim().length < 5) f.full_name = "Informe seu nome completo";
  const phone = c.phone.replace(/\D/g, "");
  if (phone.length < 10 || phone.length > 13) f.phone = "Informe um WhatsApp válido com DDD";
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) f.email = "E-mail inválido";
  if (c.cep.replace(/\D/g, "").length !== 8) f.cep = "Informe um CEP com 8 números";
  if (c.city.trim().length < 2) f.city = "Informe a cidade";
  if (!c.state) f.state = "Selecione o estado";
  return f;
}

function maskCep(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function QuoteForm({ slug, corretoraNome }: { slug: string; corretoraNome: string }) {
  const m = modalityBySlug(slug)!;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(() => {
    const a: Answers = {};
    if (m.questions.some((q) => q.type === "equipments")) a.equipamentos = [{ ...EMPTY_EQUIPMENT }];
    return a;
  });
  const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [consentShare, setConsentShare] = useState(false);
  const [formError, setFormError] = useState("");
  const [result, setResult] = useState<{ protocol: string; whatsapp: string } | null>(null);
  const [cepStatus, setCepStatus] = useState("");
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  const firstRender = useRef(true);

  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step, result]);

  const clearError = (name: string) =>
    setErrors((e) => {
      if (!(name in e)) return e;
      const rest = { ...e };
      delete rest[name];
      return rest;
    });
  const setAnswer = (name: string, v: Answers[string]) => {
    setAnswers((a) => ({ ...a, [name]: v }));
    clearError(name);
  };
  const setC = (k: keyof Contact, v: string) => {
    setContact((c) => ({ ...c, [k]: v }));
    clearError(k);
  };

  async function lookupCep(cep: string) {
    const d = cep.replace(/\D/g, "");
    if (d.length !== 8) return;
    setCepStatus("Buscando endereço...");
    try {
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
      const j = await r.json();
      if (j.erro) {
        setCepStatus("CEP não encontrado. Preencha o endereço manualmente.");
        return;
      }
      setContact((c) => ({
        ...c,
        street: j.logradouro || c.street,
        district: j.bairro || c.district,
        city: j.localidade || c.city,
        state: j.uf || c.state,
      }));
      setCepStatus("Endereço encontrado. Confira e complete o número.");
    } catch {
      setCepStatus("Não foi possível buscar o CEP agora. Preencha o endereço manualmente.");
    }
  }

  function next() {
    setFormError("");
    if (step === 0) {
      const v = validateAnswers(m, answers);
      if (!v.ok) {
        setErrors(v.fields);
        setFormError("Confira os campos destacados.");
        return;
      }
    }
    if (step === 1) {
      const f = checkContact(contact);
      if (Object.keys(f).length) {
        setErrors(f);
        setFormError("Confira os campos destacados.");
        return;
      }
    }
    setErrors({});
    setStep((s) => s + 1);
  }

  function submit() {
    setFormError("");
    if (!consentPrivacy || !consentShare) {
      setFormError("Para enviar, marque as duas autorizações abaixo.");
      return;
    }
    const fd = new FormData();
    fd.set("modality", m.slug);
    fd.set("answers", JSON.stringify(answers));
    fd.set("contact", JSON.stringify(contact));
    fd.set("consent_privacy", "on");
    fd.set("consent_share", "on");
    fd.set("form_ts", String(Math.round(performance.now() - shownAt.current)));
    fd.set("website_hp", "");
    startTransition(async () => {
      try {
        const res = await submitInsuranceRequest(null, fd);
        if (res.ok && res.data) {
          setResult({ protocol: res.data.protocol, whatsapp: res.data.whatsapp });
        } else {
          setFormError(res.error ?? "Não foi possível enviar.");
          if (res.fields) {
            setErrors(res.fields);
            const inContact = Object.keys(res.fields).some((k) => k in EMPTY_CONTACT);
            setStep(inContact ? 1 : 0);
          }
        }
      } catch {
        setFormError("Não foi possível enviar agora. Verifique sua internet e tente de novo.");
      }
    });
  }

  if (result) {
    return (
      <div className="card space-y-5 p-6 text-center sm:p-8" role="status">
        <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-24 text-2xl font-semibold text-navy-900 outline-none">Solicitação registrada!</h2>
        <p className="text-slate-700">
          Protocolo: <strong className="font-mono">{result.protocol}</strong>
        </p>
        {result.whatsapp ? (
          <>
            <p className="text-slate-700">
              Agora toque no botão abaixo para abrir o WhatsApp da corretora com a mensagem pronta. <strong>Confira e toque em enviar</strong> para
              que a {corretoraNome} receba seus dados e inicie a cotação.
            </p>
            <a href={result.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex">
              Enviar pelo WhatsApp
            </a>
          </>
        ) : (
          <p className="text-slate-700">
            Seus dados foram enviados para a {corretoraNome}, que vai entrar em contato pelo WhatsApp informado.
          </p>
        )}
        <p className="text-sm text-slate-500">Não há aprovação automática: a corretora analisa o seu perfil com as seguradoras e retorna com as opções.</p>
        <Link href="/elas-protegidas" className="btn-ghost btn-sm">Voltar ao ELAS PROTEGIDAS</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-3 gap-2" aria-label="Etapas">
        {STEP_TITLES.map((t, i) => (
          <li key={t} aria-current={i === step ? "step" : undefined} className="space-y-1">
            <div className={`h-2 rounded-full ${i <= step ? "bg-gold-500" : "bg-cream-200"}`} />
            <p className={`text-xs sm:text-sm ${i === step ? "font-semibold text-navy-900" : "text-slate-500"}`}>
              {i + 1}. {t}
            </p>
          </li>
        ))}
      </ol>

      <div className="card space-y-5 p-5 sm:p-7">
        <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-24 text-2xl font-semibold text-navy-900 outline-none">
          Etapa {step + 1} de 3: {STEP_TITLES[step]}
        </h2>

        {formError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{formError}</div>
        )}

        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {m.questions.filter((q) => isShown(q, answers)).map((q) => (
              <QuestionField key={q.name} q={q} value={answers[q.name]} error={errors[q.name]} onChange={(v) => setAnswer(q.name, v)} />
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-6">
            <Input className="sm:col-span-6" label="Nome completo" name="full_name" required autoComplete="name" value={contact.full_name} error={errors.full_name} onChange={(v) => setC("full_name", v)} />
            <Input className="sm:col-span-3" label="WhatsApp com DDD" name="phone" required type="tel" inputMode="tel" autoComplete="tel-national" value={contact.phone} error={errors.phone} onChange={(v) => setC("phone", maskPhone(v))} />
            <Input className="sm:col-span-3" label="E-mail (opcional)" name="email" type="email" autoComplete="email" value={contact.email} error={errors.email} onChange={(v) => setC("email", v)} />
            <div className="sm:col-span-2">
              <Input label="CEP" name="cep" required inputMode="numeric" autoComplete="postal-code" value={contact.cep} error={errors.cep}
                onChange={(v) => {
                  const masked = maskCep(v);
                  setC("cep", masked);
                  if (masked.replace(/\D/g, "").length === 8) lookupCep(masked);
                }} />
              <p className="field-hint" aria-live="polite">{cepStatus || <a href="https://buscacepinter.correios.com.br/" target="_blank" rel="noopener noreferrer" className="underline">Não sei meu CEP</a>}</p>
            </div>
            <Input className="sm:col-span-4" label="Rua / avenida" name="street" autoComplete="address-line1" value={contact.street} onChange={(v) => setC("street", v)} />
            <Input className="sm:col-span-2" label="Número" name="number" value={contact.number} onChange={(v) => setC("number", v)} />
            <Input className="sm:col-span-2" label="Complemento" name="complement" autoComplete="address-line2" value={contact.complement} onChange={(v) => setC("complement", v)} />
            <Input className="sm:col-span-2" label="Bairro" name="district" value={contact.district} onChange={(v) => setC("district", v)} />
            <Input className="sm:col-span-4" label="Cidade" name="city" required autoComplete="address-level2" value={contact.city} error={errors.city} onChange={(v) => setC("city", v)} />
            <div className="sm:col-span-2">
              <label htmlFor="state" className="field-label">Estado <span className="text-gold-600">*</span></label>
              <select id="state" className="field-input" value={contact.state} aria-invalid={!!errors.state} onChange={(e) => setC("state", e.target.value)}>
                <option value="">Selecione</option>
                {STATES.map((s) => <option key={s.uf} value={s.uf}>{s.name}</option>)}
              </select>
              {errors.state && <p className="mt-1 text-xs text-red-700">{errors.state}</p>}
            </div>
            <div className="sm:col-span-6">
              <label htmlFor="contact_time" className="field-label">Melhor horário para contato</label>
              <select id="contact_time" className="field-input" value={contact.contact_time} onChange={(e) => setC("contact_time", e.target.value)}>
                <option value="">Selecione</option>
                {CONTACT_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <p className="text-sm text-slate-600">Confira as informações. Se precisar, volte e corrija.</p>
            <dl className="divide-y divide-cream-200 rounded-xl border border-cream-200 bg-white text-sm">
              <SummaryRow label="Seguro" value={m.title} />
              {m.questions.filter((q) => isShown(q, answers)).map((q) => {
                const v = formatAnswer(q, answers[q.name]);
                return v ? <SummaryRow key={q.name} label={q.label} value={v} /> : null;
              })}
              <SummaryRow label="Nome" value={contact.full_name} />
              <SummaryRow label="WhatsApp" value={contact.phone} />
              {contact.email && <SummaryRow label="E-mail" value={contact.email} />}
              <SummaryRow label="Endereço" value={[contact.street, contact.number, contact.complement, contact.district].filter(Boolean).join(", ") || "Não informado"} />
              <SummaryRow label="Cidade/UF" value={`${contact.city}/${contact.state}`} />
              <SummaryRow label="CEP" value={contact.cep} />
              {contact.contact_time && <SummaryRow label="Melhor horário" value={contact.contact_time} />}
            </dl>
            <div className="space-y-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-cream-200 bg-white p-3 text-sm leading-snug">
                <input type="checkbox" checked={consentPrivacy} onChange={(e) => setConsentPrivacy(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-navy-800" />
                <span>
                  Li e aceito o <Link href="/elas-protegidas/privacidade" target="_blank" className="font-semibold underline">aviso de privacidade do ELAS PROTEGIDAS</Link>.
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-cream-200 bg-white p-3 text-sm leading-snug">
                <input type="checkbox" checked={consentShare} onChange={(e) => setConsentShare(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-navy-800" />
                <span>
                  Autorizo o envio destes dados à {corretoraNome} e, quando necessário para a cotação, às seguradoras consultadas. Sei que
                  não há preço pronto nem aprovação automática.
                </span>
              </label>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-3 pt-2">
          {step > 0 ? (
            <button type="button" className="btn-outline" onClick={() => { setErrors({}); setFormError(""); setStep((s) => s - 1); }} disabled={pending}>
              Voltar
            </button>
          ) : (
            <Link href="/elas-protegidas" className="btn-ghost">Trocar de seguro</Link>
          )}
          {step < 2 ? (
            <button type="button" className="btn-navy" onClick={next}>Continuar</button>
          ) : (
            <button type="button" className="btn-gold" onClick={submit} disabled={pending}>
              {pending ? "Enviando..." : "SOLICITAR COTAÇÃO"}
            </button>
          )}
        </div>
      </div>
      <p className="text-center text-xs text-slate-500">
        Não pedimos CPF, documentos nem informações de saúde neste formulário.
      </p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 px-4 py-2.5 sm:grid-cols-[14rem_1fr]">
      <dt className="text-slate-500">{label}</dt>
      <dd className="whitespace-pre-line font-medium text-navy-900">{value}</dd>
    </div>
  );
}

function Input({
  label, name, value, onChange, error, required, className, ...rest
}: { label: string; name: string; value: string; onChange: (v: string) => void; error?: string; required?: boolean; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label} {required && <span className="text-gold-600">*</span>}
      </label>
      <input id={name} name={name} className="field-input" value={value} aria-invalid={!!error} aria-describedby={error ? `${name}-erro` : undefined} onChange={(e) => onChange(e.target.value)} {...rest} />
      {error && <p id={`${name}-erro`} className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

function QuestionField({ q, value, error, onChange }: { q: Question; value: Answers[string] | undefined; error?: string; onChange: (v: Answers[string]) => void }) {
  const id = `q-${q.name}`;
  const wide = q.type === "multi" || q.type === "textarea" || q.type === "equipments";
  const label = (
    <>
      {q.label} {q.required && <span className="text-gold-600">*</span>}
    </>
  );
  const hint = q.hint ? <p className="field-hint">{q.hint}</p> : null;
  const err = error ? <p id={`${id}-erro`} className="mt-1 text-xs text-red-700">{error}</p> : null;
  const str = typeof value === "string" ? value : "";

  if (q.type === "multi" || q.type === "yesno") {
    const opts = q.type === "yesno" ? ["Sim", "Não"] : q.options ?? [];
    const arr = Array.isArray(value) ? (value as string[]) : [];
    return (
      <fieldset className={wide ? "sm:col-span-2" : ""} aria-invalid={!!error}>
        <legend className="field-label">{label}</legend>
        {hint}
        <div className={`mt-1 grid gap-2 ${q.type === "yesno" ? "grid-cols-2" : "sm:grid-cols-2"}`}>
          {opts.map((o) => {
            const checked = q.type === "yesno" ? str === o : arr.includes(o);
            return (
              <label key={o} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm ${checked ? "border-navy-800 bg-cream-100" : "border-cream-200 bg-white"}`}>
                <input
                  type={q.type === "yesno" ? "radio" : "checkbox"}
                  name={id}
                  checked={checked}
                  onChange={() => onChange(q.type === "yesno" ? o : checked ? arr.filter((x) => x !== o) : [...arr, o])}
                  className="h-4 w-4 accent-navy-800"
                />
                {o}
              </label>
            );
          })}
        </div>
        {err}
      </fieldset>
    );
  }

  if (q.type === "equipments") {
    const list = Array.isArray(value) ? (value as Equipment[]) : [];
    const update = (i: number, k: keyof Equipment, v: string) => onChange(list.map((e, j) => (j === i ? { ...e, [k]: v } : e)));
    return (
      <fieldset className="space-y-3 sm:col-span-2">
        <legend className="field-label">{label}</legend>
        {hint}
        {list.map((e, i) => (
          <div key={i} className="space-y-3 rounded-xl border border-cream-200 bg-cream-50 p-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-navy-900">Equipamento {i + 1}</p>
              {list.length > 1 && (
                <button type="button" className="text-sm text-red-700 underline" onClick={() => onChange(list.filter((_, j) => j !== i))}>
                  Remover
                </button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor={`${id}-${i}-tipo`} className="field-label">Tipo <span className="text-gold-600">*</span></label>
                <select id={`${id}-${i}-tipo`} className="field-input" value={e.tipo} onChange={(ev) => update(i, "tipo", ev.target.value)}>
                  <option value="">Selecione</option>
                  {EQUIPMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <Input label="Marca" name={`${id}-${i}-marca`} value={e.marca} onChange={(v) => update(i, "marca", v)} maxLength={80} />
              <Input label="Modelo" name={`${id}-${i}-modelo`} value={e.modelo} onChange={(v) => update(i, "modelo", v)} maxLength={80} />
              <Input label="Ano" name={`${id}-${i}-ano`} inputMode="numeric" value={e.ano} onChange={(v) => update(i, "ano", v.replace(/\D/g, "").slice(0, 4))} />
              <Input label="Valor aproximado (R$)" name={`${id}-${i}-valor`} inputMode="decimal" value={e.valor} onChange={(v) => update(i, "valor", v.replace(/[^\d.,]/g, "").slice(0, 20))} />
              <div className="sm:col-span-2">
                <label htmlFor={`${id}-${i}-nota`} className="field-label">Tem nota fiscal?</label>
                <select id={`${id}-${i}-nota`} className="field-input" value={e.nota} onChange={(ev) => update(i, "nota", ev.target.value)}>
                  <option value="">Selecione</option>
                  <option value="Sim">Sim</option>
                  <option value="Não">Não</option>
                </select>
              </div>
            </div>
          </div>
        ))}
        {list.length < 30 && (
          <button type="button" className="btn-outline btn-sm" onClick={() => onChange([...list, { ...EMPTY_EQUIPMENT }])}>
            + Adicionar outro equipamento
          </button>
        )}
        {err}
      </fieldset>
    );
  }

  const common = {
    id,
    className: "field-input",
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-erro` : undefined,
  };

  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="field-label">{label}</label>
      {q.type === "select" ? (
        <select {...common} value={str} onChange={(e) => onChange(e.target.value)}>
          <option value="">Selecione</option>
          {q.options?.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : q.type === "textarea" ? (
        <textarea {...common} rows={4} maxLength={q.max ?? 600} value={str} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input
          {...common}
          type={q.type === "date" ? "date" : "text"}
          inputMode={q.type === "number" || q.type === "year" ? "numeric" : q.type === "money" ? "decimal" : undefined}
          maxLength={q.type === "year" ? 4 : q.max ?? 200}
          placeholder={q.type === "money" ? "Ex.: 50.000" : undefined}
          value={str}
          onChange={(e) => onChange(q.type === "year" || q.type === "number" ? e.target.value.replace(/\D/g, "") : q.type === "money" ? e.target.value.replace(/[^\d.,]/g, "") : e.target.value)}
        />
      )}
      {hint}
      {err}
    </div>
  );
}
