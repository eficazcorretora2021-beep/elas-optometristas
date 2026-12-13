import "server-only";
import { createHash } from "crypto";
import { headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Hash do IP (nunca guardamos o IP em texto). */
export async function ipHash() {
  const h = await headers();
  const ip =
    h.get("x-nf-client-connection-ip") ??
    h.get("cf-connecting-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "desconhecido";
  const salt = process.env.RATE_LIMIT_SALT ?? "elas-optometristas";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/**
 * Proteção contra spam: campo-armadilha invisível, tempo mínimo de preenchimento
 * e limite de envios por hora (registrado no banco).
 */
export async function antiSpam(
  supabase: SupabaseClient,
  formData: FormData,
  kind: string,
  max = 5,
): Promise<string | null> {
  if (String(formData.get("website_hp") ?? "").length > 0) return "Envio bloqueado.";
  // form_ts = milissegundos que a pessoa passou com o formulário aberto.
  const elapsed = Number(formData.get("form_ts") ?? 0);
  if (!Number.isFinite(elapsed) || elapsed < 3000) return "Envio muito rápido. Aguarde alguns segundos e tente de novo.";
  const { data, error } = await supabase.rpc("register_submission", {
    p_ip_hash: await ipHash(),
    p_kind: kind,
    p_max: max,
    p_window_minutes: 60,
  });
  if (error) return "Não foi possível validar o envio agora. Tente novamente.";
  if (data === false) return "Limite de envios atingido. Tente novamente em uma hora.";
  return null;
}
