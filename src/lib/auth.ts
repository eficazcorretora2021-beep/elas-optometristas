import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export type Role = "admin_geral" | "moderadora" | "oportunidades" | "noticias" | "corretora";
export type Staff = { id: string; email: string; full_name: string | null; role: Role; /** autorizada pela corretora (ELAS PROTEGIDAS) */ corretora: boolean };

export async function getStaff(): Promise<Staff | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) return null;
  const { data } = await supabase.from("profiles").select("id,email,full_name,role,active").eq("id", uid).maybeSingle();
  if (!data || !data.active || !data.role) return null;
  // A equipe da corretora é definida pela própria corretora (tabela corretora_members).
  const { data: isCorretora } = await supabase.rpc("is_corretora");
  return { ...(data as Omit<Staff, "corretora">), corretora: isCorretora === true };
}

export function can(staff: Staff | null, ...roles: Role[]) {
  if (!staff) return false;
  return staff.role === "admin_geral" || roles.includes(staff.role);
}

/** Exige sessão válida e autorização da corretora. Nem a administradora geral entra sem ela. */
export async function requireCorretora(): Promise<Staff> {
  const staff = await requireStaff();
  if (!staff.corretora) redirect("/admin?erro=permissao");
  return staff;
}

/** Exige sessão válida (com MFA, quando cadastrado) e um dos papéis. */
export async function requireStaff(...roles: Role[]): Promise<Staff> {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const supabase = await createClient();
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") redirect("/admin/login/mfa");
  if (roles.length && !can(staff, ...roles)) redirect("/admin?erro=permissao");
  return staff;
}
