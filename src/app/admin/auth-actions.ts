"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SITE_URL, isSupabaseConfigured } from "@/lib/env";
import { antiSpam } from "@/lib/security";
import type { ActionState } from "@/components/ui/form";

export async function signIn(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return { error: "Banco de dados não configurado." };
  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "login", 10);
  if (spam) return { error: spam };
  const { error } = await supabase.auth.signInWithPassword({
    email: String(fd.get("email") ?? "").trim(),
    password: String(fd.get("password") ?? ""),
  });
  if (error) return { error: "E-mail ou senha incorretos." };
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") redirect("/admin/login/mfa");
  redirect("/admin");
}

export async function verifyMfa(_: ActionState | null, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp?.find((f) => f.status === "verified");
  if (!factor) redirect("/admin");
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: String(fd.get("code") ?? "").replace(/\D/g, "") });
  if (error) return { error: "Código inválido. Confira o aplicativo autenticador." };
  redirect("/admin");
}

export async function requestReset(_: ActionState | null, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return { error: "Banco de dados não configurado." };
  const supabase = await createClient();
  const spam = await antiSpam(supabase, fd, "reset", 5);
  if (spam) return { error: spam };
  await supabase.auth.resetPasswordForEmail(String(fd.get("email") ?? "").trim(), {
    redirectTo: `${SITE_URL}/admin/auth/confirm?next=/admin/conta`,
  });
  // Resposta igual sempre, para não revelar quais e-mails existem.
  return { ok: true, message: "Se este e-mail tiver acesso, você receberá um link para criar uma nova senha." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
