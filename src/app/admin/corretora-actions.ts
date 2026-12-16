"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireCorretora } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";
import { purgeSiteCache } from "@/lib/cache/purge";
import { INSURANCE_STATUS } from "@/lib/protegidas";
import { WHATSAPP_CORRETORA } from "@/lib/corretora";
import type { ActionState } from "@/components/ui/form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Atualiza o andamento comercial de uma solicitação (os dados enviados pela cliente não mudam). */
export async function updateInsuranceRequest(_: ActionState | null, fd: FormData): Promise<ActionState> {
  await requireCorretora();
  const id = s(fd, "id");
  const status = s(fd, "status");
  if (!(status in INSURANCE_STATUS)) return { error: "Status inválido." };
  const valueRaw = s(fd, "proposal_value").replace(/[^\d,.-]/g, "");
  let proposal_value: number | null = null;
  if (valueRaw) {
    const normalized = valueRaw.includes(",") ? valueRaw.replace(/\./g, "").replace(",", ".") : valueRaw;
    proposal_value = Number(normalized);
    if (!Number.isFinite(proposal_value) || proposal_value < 0) return { error: "Valor da proposta inválido. Use só números, por exemplo 1.250,00." };
  }
  const return_date = s(fd, "return_date");
  if (return_date && !/^\d{4}-\d{2}-\d{2}$/.test(return_date)) return { error: "Data de retorno inválida." };
  const insurer = s(fd, "insurer_consulted").slice(0, 200) || null;
  const notes = s(fd, "commercial_notes").slice(0, 5000) || null;
  const supabase = await createClient();
  const { error } = await supabase
    .from("insurance_requests")
    .update({ status, proposal_value, return_date: return_date || null, insurer_consulted: insurer, commercial_notes: notes })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/corretora");
  return { ok: true, message: "Atendimento atualizado." };
}

export async function deleteInsuranceRequest(fd: FormData) {
  await requireCorretora();
  const supabase = await createClient();
  await supabase.from("insurance_requests").delete().eq("id", s(fd, "id"));
  revalidatePath("/admin/corretora");
  redirect("/admin/corretora?ok=excluida");
}

export async function saveCorretoraDados(_: ActionState | null, fd: FormData): Promise<ActionState> {
  await requireCorretora();
  const rawPhone = s(fd, WHATSAPP_CORRETORA);
  const phone = rawPhone ? normalizePhone(rawPhone) : "";
  if (rawPhone && !phone) return { error: "WhatsApp inválido. Digite com DDD, por exemplo (81) 98765-4321." };
  const email = s(fd, "email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "E-mail inválido." };
  const value = {
    [WHATSAPP_CORRETORA]: phone ?? "",
    nome: s(fd, "nome").slice(0, 150),
    cnpj: s(fd, "cnpj").slice(0, 20),
    susep: s(fd, "susep").slice(0, 30),
    email: email.slice(0, 160),
  };
  const supabase = await createClient();
  const { error } = await supabase.from("corretora_settings").upsert({ key: "dados", value });
  if (error) return { error: error.message };
  await purgeSiteCache();
  revalidatePath("/", "layout");
  return { ok: true, message: "Dados da corretora salvos." };
}

/** Autoriza uma pessoa que já tem acesso ao painel a ver as solicitações da corretora. */
export async function addCorretoraMember(_: ActionState | null, fd: FormData): Promise<ActionState> {
  const me = await requireCorretora();
  const email = s(fd, "email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Digite um e-mail válido." };
  const admin = createAdminClient();
  if (!admin) return { error: "Função indisponível: falta a chave do servidor." };
  const { data: profile } = await admin.from("profiles").select("id,active,role").ilike("email", email).maybeSingle();
  if (!profile) return { error: "Essa pessoa ainda não tem acesso ao painel. Peça à administradora geral para convidá-la (pode ser com a função “Equipe da corretora”)." };
  if (!profile.active || !profile.role) return { error: "Essa pessoa está sem acesso ou inativa no painel." };
  const supabase = await createClient();
  const { error } = await supabase.from("corretora_members").insert({ user_id: profile.id, added_by: me.id });
  if (error) return { error: error.code === "23505" ? "Essa pessoa já está autorizada." : error.message };
  revalidatePath("/admin/corretora/configuracoes");
  return { ok: true, message: "Pessoa autorizada." };
}

export async function removeCorretoraMember(fd: FormData) {
  const me = await requireCorretora();
  const id = s(fd, "user_id");
  if (id === me.id) redirect("/admin/corretora/configuracoes?erro=voce");
  const supabase = await createClient();
  await supabase.from("corretora_members").delete().eq("user_id", id);
  revalidatePath("/admin/corretora/configuracoes");
  redirect("/admin/corretora/configuracoes?ok=removida");
}
