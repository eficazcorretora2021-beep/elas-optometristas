"use server";

import { randomBytes } from "crypto";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { antiSpam } from "@/lib/security";
import { formatPhone, normalizePhone, waLink } from "@/lib/format";
import { UFS, regionOf } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/env";
import { CONTACT_TIMES, buildWhatsappMessage, modalityBySlug, validateAnswers, type Answers } from "@/lib/protegidas";
import type { CorretoraDados } from "@/lib/corretora";
import type { ActionState } from "@/components/ui/form";

const opt = (max: number) =>
  z.string().trim().max(max, `Máximo de ${max} caracteres`).transform((v) => (v === "" ? null : v)).nullable().optional();

const contactSchema = z.object({
  full_name: z.string().trim().min(5, "Informe seu nome completo").max(150),
  phone: z.string().transform((v, ctx) => {
    const p = normalizePhone(v);
    if (!p) ctx.addIssue({ code: "custom", message: "Informe um WhatsApp válido com DDD" });
    return p ?? "";
  }),
  email: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "E-mail inválido")
    .transform((v) => (v === "" ? null : v.toLowerCase())),
  cep: z.string().transform((v, ctx) => {
    const d = v.replace(/\D/g, "");
    if (d.length !== 8) ctx.addIssue({ code: "custom", message: "Informe um CEP com 8 números" });
    return d;
  }),
  street: opt(200),
  number: opt(20),
  complement: opt(100),
  district: opt(100),
  city: z.string().trim().min(2, "Informe a cidade").max(100),
  state: z.string().refine((v) => UFS.includes(v), "Selecione o estado"),
  contact_time: z.string().refine((v) => v === "" || CONTACT_TIMES.includes(v), "Opção inválida").transform((v) => v || null),
});

function makeProtocol() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "EP-" + Array.from(randomBytes(8), (b) => chars[b % chars.length]).join("");
}

/** Recebe a solicitação de cotação, grava (com consentimento) e devolve o link do WhatsApp da corretora. */
export async function submitInsuranceRequest(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return { error: "O sistema ainda está sendo configurado. Tente novamente em breve." };
  const m = modalityBySlug(String(fd.get("modality") ?? ""));
  if (!m) return { error: "Modalidade inválida." };

  let answersRaw: Answers = {};
  let contactRaw: Record<string, unknown> = {};
  try {
    answersRaw = JSON.parse(String(fd.get("answers") ?? "{}"));
    contactRaw = JSON.parse(String(fd.get("contact") ?? "{}"));
  } catch {
    return { error: "Não foi possível ler o formulário. Atualize a página e tente de novo." };
  }
  if (typeof answersRaw !== "object" || answersRaw === null || Array.isArray(answersRaw)) return { error: "Formulário inválido." };

  const answers = validateAnswers(m, answersRaw);
  if (!answers.ok) return { error: "Confira as respostas sobre o seguro.", fields: answers.fields };
  const keys = ["full_name", "phone", "email", "cep", "street", "number", "complement", "district", "city", "state", "contact_time"];
  const contact = contactSchema.safeParse(Object.fromEntries(keys.map((k) => [k, typeof contactRaw[k] === "string" ? contactRaw[k] : ""])));
  if (!contact.success) {
    const fields: Record<string, string> = {};
    for (const i of contact.error.issues) fields[String(i.path[0])] ??= i.message;
    return { error: "Confira os seus dados.", fields };
  }
  if (fd.get("consent_privacy") !== "on" || fd.get("consent_share") !== "on")
    return { error: "Para enviar, é preciso aceitar o aviso de privacidade e o compartilhamento dos dados com a corretora." };

  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "seguro", 5);
  if (spam) return { error: spam };

  const protocol = makeProtocol();
  const c = contact.data;
  const { error } = await supabase.from("insurance_requests").insert({
    protocol,
    modality: m.slug,
    full_name: c.full_name,
    phone: c.phone,
    email: c.email,
    cep: c.cep,
    street: c.street ?? null,
    number: c.number ?? null,
    complement: c.complement ?? null,
    district: c.district ?? null,
    city: c.city,
    state: c.state,
    region: regionOf(c.state) ?? null,
    contact_time: c.contact_time,
    details: answers.answers,
    consent_privacy: true,
    consent_share: true,
  });
  if (error) {
    console.error("insurance insert", error.message);
    return { error: "Não foi possível registrar sua solicitação agora. Tente novamente em alguns minutos." };
  }

  const pub = createPublicClient();
  const { data: cfg } = pub ? await pub.from("corretora_settings").select("value").eq("key", "dados").maybeSingle() : { data: null };
  const dados = (cfg?.value as CorretoraDados | undefined) ?? {};
  const number = normalizePhone(dados.whatsapp_corretora ?? "");
  const message = buildWhatsappMessage(m, answers.answers, { ...c, phone: formatPhone(c.phone) }, protocol);
  return {
    ok: true,
    message: "Solicitação registrada!",
    data: { protocol, whatsapp: number ? waLink(number, message) : "" },
  };
}
