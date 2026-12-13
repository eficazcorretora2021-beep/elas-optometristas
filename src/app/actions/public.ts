"use server";

import { createHash, randomBytes, randomUUID } from "crypto";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { antiSpam } from "@/lib/security";
import { normalizePhone } from "@/lib/format";
import { UFS, regionOf, REFUSAL_MESSAGE } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/env";
import type { ActionState } from "@/components/ui/form";

const NOT_READY: ActionState = { error: "O sistema ainda está sendo configurado. Tente novamente em breve." };

const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo de ${max} caracteres`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();
const req = (min: number, max: number, msg: string) => z.string().trim().min(min, msg).max(max, `Máximo de ${max} caracteres`);
const uf = z.string().refine((v) => UFS.includes(v), "Selecione o estado");
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
};

function fieldErrors(err: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const i of err.issues) fields[String(i.path[0])] ??= i.message;
  return { error: "Confira os campos destacados.", fields } satisfies ActionState;
}

/** Valida imagem pelo conteúdo (assinatura do arquivo), não só pela extensão. */
async function readImage(file: FormDataEntryValue | null) {
  if (!file || typeof file === "string" || file.size === 0) return { none: true as const };
  if (file.size > 5 * 1024 * 1024) return { error: "A foto deve ter no máximo 5 MB." };
  const buf = Buffer.from(await file.arrayBuffer());
  let ext: string | null = null;
  let type = "";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) [ext, type] = ["jpg", "image/jpeg"];
  else if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) [ext, type] = ["png", "image/png"];
  else if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") [ext, type] = ["webp", "image/webp"];
  if (!ext) return { error: "Formato de foto não aceito. Use JPG, PNG ou WEBP." };
  return { buf, ext, type };
}

async function uploadSubmission(folder: "membros" | "depoimentos", file: FormDataEntryValue | null) {
  const img = await readImage(file);
  if ("none" in img) return { path: null };
  if ("error" in img) return { error: img.error };
  const supabase = await createClient();
  const path = `${folder}/${randomUUID()}.${img.ext}`;
  const { error } = await supabase.storage.from("submissions").upload(path, img.buf, { contentType: img.type, upsert: false });
  if (error) return { error: "Não foi possível enviar a foto. Tente outra imagem ou envie sem foto." };
  return { path };
}

// ---------------------------------------------------------------------------
// Ingresso na comunidade
// ---------------------------------------------------------------------------
const membershipSchema = z.object({
  full_name: req(5, 150, "Informe seu nome completo"),
  city: req(2, 100, "Informe sua cidade"),
  state: uf,
  phone: z.string().transform((v, ctx) => {
    const p = normalizePhone(v);
    if (!p) ctx.addIssue({ code: "custom", message: "Informe um WhatsApp válido com DDD" });
    return p ?? "";
  }),
  education: z.enum(["tecnica", "tecnologa", "bacharel", "outra"], { message: "Selecione sua formação" }),
  education_other: opt(120),
  institution: opt(150),
  instagram: opt(60),
  bio: opt(1000),
});

function makeProtocol() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  return "EO-" + Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export async function submitMembership(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const parsed = membershipSchema.safeParse(Object.fromEntries(["full_name", "city", "state", "phone", "education", "education_other", "institution", "instagram", "bio"].map((k) => [k, str(fd, k)])));
  if (!parsed.success) return fieldErrors(parsed.error);
  if (!bool(fd, "consent_data") || !bool(fd, "consent_privacy"))
    return { error: "Para enviar, é preciso aceitar o tratamento de dados e a política de privacidade." };

  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "comunidade", 3);
  if (spam) return { error: spam };

  const consentImage = bool(fd, "consent_image");
  const photo = await uploadSubmission("membros", fd.get("photo"));
  if ("error" in photo) return { error: photo.error };

  const protocol = makeProtocol();
  const token = randomBytes(6).toString("base64url").toUpperCase().replace(/[^A-Z0-9]/g, "X").slice(0, 8);
  const { error } = await supabase.from("membership_requests").insert({
    ...parsed.data,
    region: regionOf(parsed.data.state),
    instagram: parsed.data.instagram?.replace(/^@/, "") ?? null,
    protocol,
    token_hash: createHash("sha256").update(token).digest("hex"),
    photo_path: photo.path,
    consent_data: true,
    consent_privacy: true,
    consent_image: consentImage,
    consent_map: bool(fd, "consent_map"),
  });
  if (error) {
    console.error("membership insert", error.message);
    return { error: "Não foi possível registrar sua solicitação agora. Tente novamente em alguns minutos." };
  }
  return { ok: true, message: "Solicitação recebida!", data: { protocol, token } };
}

export async function checkMembershipStatus(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const protocol = str(fd, "protocol").trim().toUpperCase();
  const token = str(fd, "token").trim().toUpperCase();
  if (!/^EO-[A-Z0-9]{8}$/.test(protocol) || token.length < 6) return { error: "Confira o protocolo e o código de acesso." };
  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "status", 20);
  if (spam) return { error: spam };
  const { data, error } = await supabase.rpc("get_membership_status", { p_protocol: protocol, p_token: token });
  if (error) return { error: "Não foi possível consultar agora." };
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return { error: "Protocolo ou código de acesso não encontrado." };
  const result: Record<string, string> = { status: row.status, first_name: row.first_name ?? "" };
  if (row.status === "aprovada") {
    result.invite_link = row.invite_link ?? "";
    result.message = row.message ?? "";
  } else if (row.status === "recusada") {
    result.message = REFUSAL_MESSAGE;
  } else if (row.status === "info_solicitada") {
    result.message = row.message ?? "";
  }
  return { ok: true, data: result };
}

// ---------------------------------------------------------------------------
// Oportunidades enviadas pelo público
// ---------------------------------------------------------------------------
const oppSchema = z.object({
  title: req(5, 160, "Informe um título (mínimo 5 caracteres)"),
  job_type: z.enum(["diaria", "vaga_fixa", "plantao", "substituicao", "acao_especifica", "atendimento_otica", "atendimento_empresarial", "campanha_saude_visual", "parceria"], { message: "Selecione o tipo de vaga" }),
  service_type: z.enum(["otica", "acao_especifica", "empresarial", "campanha", "outro"]).nullable().optional().or(z.literal("").transform(() => null)),
  city: req(2, 100, "Informe a cidade"),
  state: uf,
  address_ref: opt(200),
  contractor_name: opt(150),
  phone: opt(30),
  whatsapp: opt(30),
  date_start: opt(10),
  date_end: opt(10),
  schedule: opt(120),
  pay: opt(120),
  description: opt(4000),
  origin: z.enum(["contratante_direto", "grupo_whatsapp", "grupo_profissional", "instagram", "indicacao", "outro"], { message: "Informe a origem" }),
  notes: opt(1000),
  submitter_name: opt(150),
  submitter_contact: opt(150),
});

export async function submitOpportunity(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const keys = Object.keys(oppSchema.shape);
  const parsed = oppSchema.safeParse(Object.fromEntries(keys.map((k) => [k, str(fd, k)])));
  if (!parsed.success) return fieldErrors(parsed.error);
  const d = parsed.data;
  const phone = d.phone ? normalizePhone(d.phone) : null;
  const whatsapp = d.whatsapp ? normalizePhone(d.whatsapp) : null;
  if ((d.phone && !phone) || (d.whatsapp && !whatsapp)) return { error: "Telefone ou WhatsApp inválido. Use DDD + número.", fields: { phone: "Verifique" } };
  if (!bool(fd, "consent_terms")) return { error: "Confirme que as informações são verdadeiras e que você aceita os termos." };

  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "oportunidade", 5);
  if (spam) return { error: spam };

  const expires = d.date_end ?? d.date_start;
  const { error } = await supabase.from("opportunities").insert({
    ...d,
    phone,
    whatsapp,
    contact_public: bool(fd, "contact_public") && Boolean(phone || whatsapp),
    urgent: bool(fd, "urgent"),
    region: regionOf(d.state),
    ...(expires ? { expires_on: expires } : {}),
  });
  if (error) {
    console.error("opp insert", error.message);
    return { error: "Não foi possível enviar a oportunidade. Confira as datas e tente novamente." };
  }
  return { ok: true, message: "Oportunidade enviada! Ela será publicada após a análise da equipe." };
}

// ---------------------------------------------------------------------------
// Histórias e depoimentos
// ---------------------------------------------------------------------------
const testimonialSchema = z.object({
  name: req(2, 150, "Informe seu nome"),
  city: opt(100),
  state: z.string().refine((v) => v === "" || UFS.includes(v)).transform((v) => v || null),
  education: opt(120),
  experience: opt(60),
  instagram: opt(60),
  phone: opt(30),
  title: req(3, 160, "Dê um título à sua história"),
  story: req(50, 6000, "Conte sua história (mínimo 50 caracteres)"),
  learnings: opt(2000),
  message: opt(600),
});

export async function submitTestimonial(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const parsed = testimonialSchema.safeParse(Object.fromEntries(Object.keys(testimonialSchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) return fieldErrors(parsed.error);
  if (!bool(fd, "consent_publication")) return { error: "É preciso autorizar a publicação da história." };
  const phone = parsed.data.phone ? normalizePhone(parsed.data.phone) : null;
  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "historia", 3);
  if (spam) return { error: spam };
  const consentImage = bool(fd, "consent_image");
  const photo = consentImage ? await uploadSubmission("depoimentos", fd.get("photo")) : { path: null };
  if ("error" in photo) return { error: photo.error };
  const { error } = await supabase.from("testimonials").insert({
    ...parsed.data,
    instagram: parsed.data.instagram?.replace(/^@/, "") ?? null,
    region: parsed.data.state ? regionOf(parsed.data.state) : null,
    phone,
    phone_public: Boolean(phone) && bool(fd, "phone_public"),
    photo_path: photo.path,
    consent_publication: true,
    consent_image: consentImage,
  });
  if (error) {
    console.error("testimonial insert", error.message);
    return { error: "Não foi possível enviar sua história agora." };
  }
  return { ok: true, message: "História recebida! Ela será publicada depois da aprovação da moderação." };
}

// ---------------------------------------------------------------------------
// Relatos (VAMOS DENUNCIAR)
// ---------------------------------------------------------------------------
const reportSchema = z.object({
  subject: req(5, 200, "Informe o assunto"),
  description: req(30, 5000, "Descreva o ocorrido (mínimo 30 caracteres)"),
  city: opt(100),
  state: z.string().refine((v) => v === "" || UFS.includes(v)).transform((v) => v || null),
  evidence_links: opt(2000),
  reporter_name: opt(150),
  reporter_contact: opt(150),
});

export async function submitReport(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const parsed = reportSchema.safeParse(Object.fromEntries(Object.keys(reportSchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) return fieldErrors(parsed.error);
  if (!bool(fd, "consent_truth") || !bool(fd, "consent_data")) return { error: "Confirme as duas declarações para enviar." };
  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "relato", 3);
  if (spam) return { error: spam };
  const { error } = await supabase.from("reports").insert({ ...parsed.data, consent_truth: true, consent_data: true });
  if (error) return { error: "Não foi possível enviar o relato agora." };
  return { ok: true, message: "Relato recebido. A moderação vai analisar a documentação com cuidado. Nada é publicado sem verificação." };
}

// ---------------------------------------------------------------------------
// Contato, sugestões, LGPD e newsletter
// ---------------------------------------------------------------------------
const contactSchema = z.object({
  name: req(2, 150, "Informe seu nome"),
  email: z.string().trim().transform((v) => v || null).pipe(z.email("E-mail inválido").nullable()),
  phone: opt(30),
  subject: req(2, 160, "Informe o assunto"),
  message: req(10, 4000, "Escreva sua mensagem (mínimo 10 caracteres)"),
  kind: z.enum(["contato", "sugestao"]).catch("contato"),
});

export async function submitContact(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const parsed = contactSchema.safeParse(Object.fromEntries(Object.keys(contactSchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) return fieldErrors(parsed.error);
  if (!parsed.data.email && !parsed.data.phone) return { error: "Informe um e-mail ou telefone para retorno." };
  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "contato", 5);
  if (spam) return { error: spam };
  const phone = parsed.data.phone ? normalizePhone(parsed.data.phone) : null;
  const { error } = await supabase.from("contact_messages").insert({ ...parsed.data, phone });
  if (error) return { error: "Não foi possível enviar sua mensagem agora." };
  return { ok: true, message: "Mensagem enviada! Retornaremos assim que possível." };
}

const privacySchema = z.object({
  name: req(2, 150, "Informe seu nome"),
  contact: req(5, 150, "Informe um e-mail ou telefone"),
  protocol: opt(20),
  request_type: z.enum(["acesso", "correcao", "exclusao", "revogacao", "outro"], { message: "Selecione o tipo de solicitação" }),
  details: opt(3000),
});

export async function submitPrivacyRequest(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const parsed = privacySchema.safeParse(Object.fromEntries(Object.keys(privacySchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) return fieldErrors(parsed.error);
  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "lgpd", 3);
  if (spam) return { error: spam };
  const { error } = await supabase.from("privacy_requests").insert(parsed.data);
  if (error) return { error: "Não foi possível registrar sua solicitação agora." };
  return { ok: true, message: "Solicitação registrada. Vamos responder no prazo previsto pela LGPD (até 15 dias)." };
}

export async function subscribeNewsletter(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const email = str(fd, "email").trim().toLowerCase();
  if (!z.email().safeParse(email).success) return { error: "Informe um e-mail válido." };
  if (!bool(fd, "consent")) return { error: "Marque a autorização para receber e-mails." };
  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "newsletter", 5);
  if (spam) return { error: spam };
  const { error } = await supabase.from("newsletter_subscribers").insert({ email, consent: true });
  if (error && !error.message.includes("duplicate")) return { error: "Não foi possível cadastrar agora." };
  return { ok: true, message: "Pronto! Você vai receber nossas novidades." };
}
