"use server";

import { imageKind } from "@/lib/image-kind";
import { BUILTIN_PATHS } from "@/lib/site-images";
import { randomBytes, randomUUID } from "crypto";
import { sha256Hex } from "@/lib/preview";
import { revalidatePath } from "next/cache";
import { purgeSiteCache } from "@/lib/cache/purge";
import { DEFAULT_THEME, checkTheme } from "@/lib/theme";
import { welcomeMessage } from "@/lib/welcome";
import { getSettings } from "@/lib/data";
import { SUPABASE_URL } from "@/lib/env";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireStaff, type Role } from "@/lib/auth";
import { ENTITIES, type FieldDef } from "@/lib/entities";
import { normalizePhone, slugify } from "@/lib/format";
import { UFS, regionOf } from "@/lib/constants";
import { SITE_URL } from "@/lib/env";
import type { ActionState } from "@/components/ui/form";

const s = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

/** Atualiza o site público na hora (limpa o cache das páginas). */
async function refreshSite() {
  await purgeSiteCache();
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------------------
// Upload de imagem pública (bucket public-images)
// ---------------------------------------------------------------------------
async function uploadPublicImage(file: File, folder: string): Promise<{ url?: string; error?: string }> {
  if (file.size > 5 * 1024 * 1024) return { error: "Imagem acima de 5 MB." };
  const kind = await imageKind(file);
  if (!kind) return { error: "Use imagens JPG, PNG ou WEBP." };
  const { ext, type } = kind;
  const supabase = await createClient();
  const path = `${folder}/${randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("public-images").upload(path, file, { contentType: type });
  if (error) return { error: "Falha ao enviar a imagem: " + error.message };
  return { url: supabase.storage.from("public-images").getPublicUrl(path).data.publicUrl };
}

export async function uploadImageAction(_: ActionState | null, fd: FormData): Promise<ActionState> {
  await requireStaff();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Escolha uma imagem." };
  const folder = ["noticias", "cursos", "fornecedores", "eventos", "geral"].includes(s(fd, "folder")) ? s(fd, "folder") : "geral";
  const r = await uploadPublicImage(file, folder);
  if (r.error) return { error: r.error };
  revalidatePath("/admin/imagens");
  return { ok: true, message: "Imagem enviada.", data: { url: r.url! } };
}

export async function deleteImageAction(fd: FormData) {
  await requireStaff("admin_geral", "noticias");
  const path = s(fd, "path");
  if (!/^[a-z]+\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)) return;
  const supabase = await createClient();
  await supabase.storage.from("public-images").remove([path]);
  revalidatePath("/admin/imagens");
}

// ---------------------------------------------------------------------------
// CRUD genérico (notícias, oportunidades, cursos, fornecedores, eventos)
// ---------------------------------------------------------------------------
async function parseField(f: FieldDef, fd: FormData): Promise<{ value?: unknown; error?: string }> {
  const raw = s(fd, f.name);
  switch (f.type) {
    case "checkbox":
      return { value: fd.get(f.name) === "on" };
    case "phone": {
      if (!raw) return { value: null };
      const p = normalizePhone(raw);
      return p ? { value: p } : { error: `${f.label}: telefone inválido` };
    }
    case "uf":
      if (!raw) return f.required ? { error: `${f.label} é obrigatório` } : { value: null };
      return UFS.includes(raw) ? { value: raw } : { error: `${f.label} inválido` };
    case "url":
      if (!raw) return { value: null };
      return /^https?:\/\//.test(raw) ? { value: raw } : { error: `${f.label}: o link deve começar com https://` };
    case "image": {
      const file = fd.get(`${f.name}__file`);
      if (file instanceof File && file.size > 0) {
        const r = await uploadPublicImage(file, "geral");
        return r.error ? { error: r.error } : { value: r.url };
      }
      return { value: raw || null };
    }
    case "images":
      return { value: raw.split(/\s+/).filter((u) => /^https?:\/\//.test(u)).slice(0, 12) };
    case "datetime":
      if (!raw) return f.required ? { error: `${f.label} é obrigatório` } : { value: null };
      return { value: new Date(raw + ":00-03:00").toISOString() };
    default:
      if (!raw) return f.required ? { error: `${f.label} é obrigatório` } : { value: null };
      if (f.max && raw.length > f.max) return { error: `${f.label}: máximo de ${f.max} caracteres` };
      return { value: raw };
  }
}

export async function saveEntity(entityKey: string, id: string | null, _: ActionState | null, fd: FormData): Promise<ActionState> {
  const def = ENTITIES[entityKey];
  if (!def) return { error: "Tipo inválido." };
  const staff = await requireStaff(...def.roles);
  const row: Record<string, unknown> = {};
  for (const f of def.fields) {
    const r = await parseField(f, fd);
    if (r.error) return { error: r.error };
    row[f.name] = r.value;
  }
  if (def.table === "news") {
    row.slug = slugify(String(row.slug || row.title || "")) || `noticia-${Date.now()}`;
    row.updated_by = staff.id;
    if (!id) row.created_by = staff.id;
  }
  if (def.table === "opportunities") {
    row.region = row.state ? regionOf(String(row.state)) : null;
    if (row.status === "publicada") {
      row.reviewed_by = staff.id;
      if (!id) row.published_at = new Date().toISOString();
    }
  }
  const supabase = await createClient();
  const q = id ? supabase.from(def.table).update(row).eq("id", id) : supabase.from(def.table).insert(row);
  const { error } = await q;
  if (error) {
    if (error.code === "23505") return { error: "Já existe um registro com este endereço (URL). Altere o campo Endereço." };
    if (error.code === "23514") return { error: "Algum campo não passou na validação. Em VAMOS DENUNCIAR, marque 'verificada' e preencha a nota de verificação. Datas finais devem ser posteriores às iniciais." };
    if (error.code === "42501") return { error: "Sua função não tem permissão para esta ação." };
    return { error: "Não foi possível salvar: " + error.message };
  }
  await refreshSite();
  redirect(`/admin/conteudo/${entityKey}?ok=1`);
}

export async function setEntityStatus(fd: FormData) {
  const def = ENTITIES[s(fd, "entity")];
  if (!def?.statusField) return;
  const staff = await requireStaff(...def.roles);
  const status = s(fd, "status");
  if (!def.statusOptions || !(status in def.statusOptions)) return;
  const supabase = await createClient();
  const patch: Record<string, unknown> = { [def.statusField]: status };
  if (def.table === "opportunities" && status === "publicada") {
    patch.reviewed_by = staff.id;
    patch.published_at = new Date().toISOString();
  }
  await supabase.from(def.table).update(patch).eq("id", s(fd, "id"));
  await refreshSite();
}

export async function deleteEntity(fd: FormData) {
  const def = ENTITIES[s(fd, "entity")];
  if (!def) return;
  await requireStaff("admin_geral");
  const supabase = await createClient();
  await supabase.from(def.table).delete().eq("id", s(fd, "id"));
  await refreshSite();
  redirect(`/admin/conteudo/${s(fd, "entity")}?ok=1`);
}

// ---------------------------------------------------------------------------
// Solicitações de ingresso
// ---------------------------------------------------------------------------
export async function decideMembership(_: ActionState | null, fd: FormData): Promise<ActionState> {
  const staff = await requireStaff("moderadora");
  const id = s(fd, "id");
  const decision = s(fd, "decision");
  const supabase = await createClient();
  const patch: Record<string, unknown> = { reviewed_by: staff.id, internal_note: s(fd, "internal_note") || null };
  if (decision === "aprovada") {
    const invite = s(fd, "invite_link");
    if (invite && !/^https:\/\//.test(invite)) return { error: "O link de convite deve começar com https://" };
    const wa = s(fd, "whatsapp_admin_id");
    if (!wa) return { error: "Selecione a administradora responsável pelo convite." };
    Object.assign(patch, {
      status: "aprovada",
      decided_at: new Date().toISOString(),
      whatsapp_admin_id: wa,
      invite_link: invite || null,
      // Sem mensagem própria, vai a mensagem de boas-vindas padrão (Configurações).
      message_to_applicant: s(fd, "message_to_applicant") || welcomeMessage(await getSettings()),
    });
  } else if (decision === "recusada") {
    Object.assign(patch, { status: "recusada", decided_at: new Date().toISOString(), invite_link: null, message_to_applicant: null });
  } else if (decision === "info_solicitada") {
    const msg = s(fd, "message_to_applicant");
    if (msg.length < 10) return { error: "Escreva quais informações complementares são necessárias." };
    Object.assign(patch, { status: "info_solicitada", message_to_applicant: msg });
  } else if (decision === "aguardando") {
    Object.assign(patch, { status: "aguardando", decided_at: null });
  } else return { error: "Decisão inválida." };
  const { error } = await supabase.from("membership_requests").update(patch).eq("id", id);
  if (error) return { error: "Não foi possível salvar: " + error.message };
  revalidatePath(`/admin/cadastros/${id}`);
  revalidatePath("/admin/cadastros");
  return { ok: true, message: "Decisão registrada." };
}

export async function setInviteStatus(fd: FormData) {
  await requireStaff("moderadora");
  const status = s(fd, "invite_status");
  if (!["nao_enviado", "enviado", "aceito", "nao_aceito", "expirado"].includes(status)) return;
  const supabase = await createClient();
  await supabase
    .from("membership_requests")
    .update({ invite_status: status, ...(status === "enviado" ? { invite_sent_at: new Date().toISOString() } : {}) })
    .eq("id", s(fd, "id"));
  revalidatePath(`/admin/cadastros/${s(fd, "id")}`);
}

export async function deleteMembership(fd: FormData) {
  await requireStaff("admin_geral");
  const supabase = await createClient();
  const { data } = await supabase.from("membership_requests").select("photo_path").eq("id", s(fd, "id")).maybeSingle();
  if (data?.photo_path) await supabase.storage.from("submissions").remove([data.photo_path]);
  await supabase.from("membership_requests").delete().eq("id", s(fd, "id"));
  redirect("/admin/cadastros?ok=1");
}

// ---------------------------------------------------------------------------
// Depoimentos
// ---------------------------------------------------------------------------
export async function moderateTestimonial(fd: FormData) {
  const staff = await requireStaff("moderadora");
  const id = s(fd, "id");
  const decision = s(fd, "decision");
  const supabase = await createClient();
  if (decision === "excluir") {
    const { data } = await supabase.from("testimonials").select("photo_path").eq("id", id).maybeSingle();
    if (data?.photo_path) await supabase.storage.from("submissions").remove([data.photo_path]);
    await supabase.from("testimonials").delete().eq("id", id);
  } else if (decision === "aprovado" || decision === "recusado" || decision === "aguardando") {
    const patch: Record<string, unknown> = { status: decision, reviewed_by: staff.id, reviewed_at: new Date().toISOString() };
    if (decision === "aprovado") {
      const { data } = await supabase.from("testimonials").select("photo_path,photo_url,consent_image").eq("id", id).maybeSingle();
      if (data?.consent_image && data.photo_path && !data.photo_url) {
        const dest = `depoimentos/${randomUUID()}.${data.photo_path.split(".").pop()}`;
        const { error } = await supabase.storage.from("submissions").copy(data.photo_path, dest, { destinationBucket: "public-images" });
        if (!error) patch.photo_url = supabase.storage.from("public-images").getPublicUrl(dest).data.publicUrl;
      }
    }
    await supabase.from("testimonials").update(patch).eq("id", id);
  }
  revalidatePath("/admin/depoimentos");
  revalidatePath("/historias");
  await refreshSite();
}

// ---------------------------------------------------------------------------
// Relatos, mensagens, LGPD, newsletter
// ---------------------------------------------------------------------------
export async function updateReport(fd: FormData) {
  const staff = await requireStaff("moderadora");
  const supabase = await createClient();
  await supabase
    .from("reports")
    .update({ status: s(fd, "status"), moderator_note: s(fd, "moderator_note") || null, handled_by: staff.id })
    .eq("id", s(fd, "id"));
  revalidatePath("/admin/denuncias");
}

export async function updateMessage(fd: FormData) {
  await requireStaff("moderadora");
  const supabase = await createClient();
  await supabase.from("contact_messages").update({ status: s(fd, "status") }).eq("id", s(fd, "id"));
  revalidatePath("/admin/mensagens");
}

export async function updatePrivacyRequest(fd: FormData) {
  await requireStaff("admin_geral");
  const supabase = await createClient();
  await supabase.from("privacy_requests").update({ status: s(fd, "status"), response_note: s(fd, "response_note") || null }).eq("id", s(fd, "id"));
  revalidatePath("/admin/privacidade");
}

// ---------------------------------------------------------------------------
// Administradoras do WhatsApp
// ---------------------------------------------------------------------------
export async function saveWhatsappAdmin(_: ActionState | null, fd: FormData): Promise<ActionState> {
  await requireStaff("admin_geral");
  const name = s(fd, "name");
  const phone = normalizePhone(s(fd, "phone"));
  if (name.length < 2) return { error: "Informe o nome." };
  if (!phone) return { error: "Telefone inválido (use DDD + número)." };
  const row = { name, phone, notes: s(fd, "notes") || null, active: fd.get("active") === "on" };
  const supabase = await createClient();
  const id = s(fd, "id");
  const { error } = id ? await supabase.from("whatsapp_admins").update(row).eq("id", id) : await supabase.from("whatsapp_admins").insert(row);
  if (error) return { error: error.message };
  revalidatePath("/admin/administradoras");
  return { ok: true, message: "Salvo." };
}

export async function deleteWhatsappAdmin(fd: FormData) {
  await requireStaff("admin_geral");
  const supabase = await createClient();
  await supabase.from("whatsapp_admins").delete().eq("id", s(fd, "id"));
  revalidatePath("/admin/administradoras");
}

// ---------------------------------------------------------------------------
// Equipe do painel (papéis)
// ---------------------------------------------------------------------------
const ROLE_VALUES: Role[] = ["admin_geral", "moderadora", "oportunidades", "noticias"];

export async function updateTeamMember(fd: FormData) {
  const me = await requireStaff("admin_geral");
  const id = s(fd, "id");
  if (id === me.id) return;
  const role = s(fd, "role");
  const supabase = await createClient();
  await supabase
    .from("profiles")
    .update({ role: ROLE_VALUES.includes(role as Role) ? role : null, active: fd.get("active") === "on" })
    .eq("id", id);
  revalidatePath("/admin/equipe");
}

export async function inviteTeamMember(_: ActionState | null, fd: FormData): Promise<ActionState> {
  await requireStaff("admin_geral");
  const email = s(fd, "email").toLowerCase();
  const role = s(fd, "role") as Role;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "E-mail inválido." };
  if (!ROLE_VALUES.includes(role)) return { error: "Escolha a função." };
  const admin = createAdminClient();
  if (!admin) return { error: "Convites automáticos exigem a chave secreta configurada na hospedagem (SUPABASE_SECRET_KEY). Veja o manual." };
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${SITE_URL}/admin/auth/confirm?next=/admin/conta`,
    data: { full_name: s(fd, "full_name") },
  });
  if (error || !data.user) return { error: "Não foi possível convidar: " + (error?.message ?? "erro desconhecido") };
  await admin.from("profiles").upsert({ id: data.user.id, email, full_name: s(fd, "full_name"), role, active: true });
  revalidatePath("/admin/equipe");
  return { ok: true, message: `Convite enviado para ${email}.` };
}

// ---------------------------------------------------------------------------
// Configurações institucionais e redes sociais
// ---------------------------------------------------------------------------
const SETTINGS_KEYS: Record<string, string[]> = {
  institucional: ["nome", "slogan", "subtitulo", "apresentacao", "missao", "email_contato", "email_privacidade"],
  redes_sociais: ["instagram_usuario", "instagram_url", "whatsapp_publico", "facebook_url", "linkedin_url", "youtube_url"],
  seo: ["google_site_verification", "analytics_id"],
  boas_vindas: ["mensagem"],
  lancamento: ["mostrar_site"],
  elas_protegidas: ["publicado"],
};

export async function saveSettings(_: ActionState | null, fd: FormData): Promise<ActionState> {
  const staff = await requireStaff("admin_geral");
  const supabase = await createClient();
  const key = s(fd, "key");
  let value: Record<string, unknown>;
  if (key === "recursos") {
    value = Object.fromEntries(fd.getAll("recursos_keys").map((k) => [String(k), fd.get(`r_${k}`) === "on"]));
  } else if (SETTINGS_KEYS[key]) {
    value = Object.fromEntries(SETTINGS_KEYS[key].map((k) => [k, s(fd, k)]));
    if (key === "seo" && value.analytics_id) {
      // Aceita o token sozinho ou o código inteiro copiado da Cloudflare.
      const raw = String(value.analytics_id);
      const token = raw.match(/"token"\s*:\s*"([0-9a-f]{32})"/i)?.[1] ?? raw.match(/^[0-9a-f]{32}$/i)?.[0];
      if (!token) return { error: "Token da Cloudflare inválido. Copie o código de Web Analytics de novo (o token tem 32 letras e números)." };
      value.analytics_id = token.toLowerCase();
    }
    for (const [k, v] of Object.entries(value)) {
      if (k.endsWith("_url") && v && !/^https:\/\//.test(String(v))) return { error: `O campo ${k} deve começar com https://` };
    }
  } else return { error: "Seção inválida." };
  const { error } = await supabase.from("site_settings").upsert({ key, value, updated_by: staff.id });
  if (error) return { error: error.message };
  await refreshSite();
  return { ok: true, message: "Configurações salvas." };
}

// Link secreto de prévia: libera o site completo em um aparelho antes do lançamento.
// O código aparece só uma vez, na hora de gerar; no banco fica só o resumo (hash).
export async function createPreviewLink(): Promise<ActionState> {
  const staff = await requireStaff("admin_geral");
  const token = randomBytes(24).toString("base64url");
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "previa", value: { hash: await sha256Hex(token), criado_em: new Date().toISOString() }, updated_by: staff.id });
  if (error) return { error: error.message };
  revalidatePath("/admin/configuracoes");
  return { ok: true, message: "Link criado. Copie agora: ele aparece só desta vez.", data: { link: `${SITE_URL}/previa/${token}` } };
}

export async function revokePreviewLink(): Promise<ActionState> {
  await requireStaff("admin_geral");
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").delete().eq("key", "previa");
  if (error) return { error: error.message };
  revalidatePath("/admin/configuracoes");
  return { ok: true, message: "Link desligado. Os celulares que usavam o link voltam a ver \u201cEm breve\u201d em até 1 minuto." };
}

export async function saveTheme(_: ActionState | null, fd: FormData): Promise<ActionState> {
  const staff = await requireStaff("admin_geral");
  const theme = fd.get("reset") === "1"
    ? DEFAULT_THEME
    : { principal: s(fd, "principal").toLowerCase(), destaque: s(fd, "destaque").toLowerCase(), fundo: s(fd, "fundo").toLowerCase() };
  const problem = checkTheme(theme);
  if (problem) return { error: problem };
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert({ key: "tema", value: theme, updated_by: staff.id });
  if (error) return { error: error.message };
  await refreshSite();
  return { ok: true, message: fd.get("reset") === "1" ? "Cores originais restauradas. Atualize o site para ver." : "Cores salvas. Atualize o site para ver." };
}

export async function runExpireOpportunities() {
  await requireStaff("oportunidades");
  // A expiração também acontece automaticamente; aqui só atualiza o status visível no painel.
  const supabase = await createClient();
  await supabase.from("opportunities").update({ status: "expirada" }).in("status", ["publicada", "aguardando"]).lt("expires_on", new Date().toISOString().slice(0, 10));
  revalidatePath("/admin/conteudo/oportunidades");
}

// ---------------------------------------------------------------------------
// Ilustrações padrão do site: trocar e voltar ao original
// ---------------------------------------------------------------------------
async function saveImageOverride(path: string, url: string | null) {
  const staff = await requireStaff("admin_geral");
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("value").eq("key", "imagens").maybeSingle();
  const current = { ...((data?.value as Record<string, string> | null) ?? {}) };
  const previous = current[path];
  if (url) current[path] = url;
  else delete current[path];
  const { error } = await supabase.from("site_settings").upsert({ key: "imagens", value: current, updated_by: staff.id });
  if (error) return { error: error.message };
  // Apaga do armazenamento a imagem que foi substituída (só as enviadas para esta função).
  const marker = "/storage/v1/object/public/public-images/";
  if (previous && previous !== url && previous.includes(marker + "site/")) {
    await supabase.storage.from("public-images").remove([previous.split(marker)[1]]);
  }
  await refreshSite();
  return { ok: true };
}

/**
 * Troca uma imagem fixa do site. O arquivo já foi enviado pelo navegador direto
 * para o armazenamento (pasta "site"); aqui só gravamos o endereço.
 */
export async function setBuiltinImage(path: string, url: string): Promise<ActionState> {
  await requireStaff("admin_geral");
  if (!BUILTIN_PATHS.has(path)) return { error: "Imagem inválida." };
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/public-images/site/`;
  if (typeof url !== "string" || !url.startsWith(prefix) || !/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(url.slice(prefix.length))) {
    return { error: "Endereço de imagem inválido." };
  }
  const r = await saveImageOverride(path, url);
  if (r.error) return { error: "Não foi possível salvar: " + r.error };
  return { ok: true, message: "Imagem trocada. Atualize a página do site para ver." };
}

export async function resetBuiltinImage(fd: FormData) {
  const path = s(fd, "path");
  if (!BUILTIN_PATHS.has(path)) return;
  await saveImageOverride(path, null);
}
