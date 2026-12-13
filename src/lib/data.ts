import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export type Settings = {
  institucional: Record<string, string>;
  redes_sociais: Record<string, string>;
  recursos: Record<string, boolean>;
  seo: Record<string, string>;
};

const DEFAULTS: Settings = {
  institucional: {},
  redes_sociais: {},
  recursos: { agenda_eventos: true, sugestoes: true, congressos: true, newsletter: true, mapa: true },
  seo: {},
};

export const getSettings = cache(async (): Promise<Settings> => {
  if (!isSupabaseConfigured) return DEFAULTS;
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key,value");
  const s: Settings = structuredClone(DEFAULTS);
  for (const row of data ?? []) (s as Record<string, unknown>)[row.key] = row.value;
  return s;
});
