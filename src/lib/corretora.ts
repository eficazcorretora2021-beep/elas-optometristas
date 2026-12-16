import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Configuração central da corretora (ELAS PROTEGIDAS).
 * O número oficial fica em corretora_settings, chave "dados", campo WHATSAPP_CORRETORA:
 * a corretora altera pelo painel (ELAS PROTEGIDAS → Configurações), sem mexer no código.
 */
export const WHATSAPP_CORRETORA = "whatsapp_corretora";

export type CorretoraDados = {
  whatsapp_corretora?: string;
  nome?: string;
  cnpj?: string;
  susep?: string;
  email?: string;
};

export const DEFAULT_CORRETORA_NOME = "Eficaz Corretora de Seguros";

export const getCorretora = cache(async (): Promise<CorretoraDados> => {
  const supabase = createPublicClient();
  if (!supabase) return {};
  const { data } = await supabase.from("corretora_settings").select("value").eq("key", "dados").maybeSingle();
  return (data?.value as CorretoraDados) ?? {};
});
