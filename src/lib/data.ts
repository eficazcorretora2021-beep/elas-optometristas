import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";

export type Settings = {
  institucional: Record<string, string>;
  redes_sociais: Record<string, string>;
  recursos: Record<string, boolean>;
  seo: Record<string, string>;
  /** caminho da ilustração padrão -> link da imagem enviada no painel */
  imagens: Record<string, string>;
  /** cores escolhidas no painel (ver src/lib/theme.ts) */
  tema: Record<string, string>;
  /** mensagem de boas-vindas para integrantes aprovadas (ver src/lib/welcome.ts) */
  boas_vindas: Record<string, string>;
  /** mostrar_site = "sim" depois do lançamento: o formulário /cadastro passa a mostrar o link do site */
  lancamento: Record<string, string>;
  /** link secreto de prévia: só o resumo (hash) do código e a data (ver src/lib/preview.ts) */
  previa: Record<string, string>;
  /** publicado = "sim" depois que o ELAS PROTEGIDAS é aprovado: entra no menu e abre ao público */
  elas_protegidas: Record<string, string>;
};

const DEFAULTS: Settings = {
  institucional: {},
  redes_sociais: {},
  recursos: { agenda_eventos: true, sugestoes: true, congressos: true, newsletter: true, mapa: true },
  seo: {},
  imagens: {},
  tema: {},
  boas_vindas: {},
  lancamento: {},
  previa: {},
  elas_protegidas: {},
};

export const getSettings = cache(async (): Promise<Settings> => {
  const supabase = createPublicClient();
  if (!supabase) return DEFAULTS;
  const { data } = await supabase.from("site_settings").select("key,value");
  const s: Settings = structuredClone(DEFAULTS);
  for (const row of data ?? []) (s as Record<string, unknown>)[row.key] = row.value;
  return s;
});
