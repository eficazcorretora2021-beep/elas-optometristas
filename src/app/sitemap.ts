import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { MODALITIES } from "@/lib/protegidas";
import { SITE_URL, SUPABASE_PUBLIC_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/noticias", "/oportunidades", "/cursos", "/fornecedores", "/historias", "/comunidade", "/mapa", "/agenda", "/contato", "/sobre", "/privacidade", "/termos"];
  const out: MetadataRoute.Sitemap = pages.map((p) => ({ url: SITE_URL + p, changeFrequency: "daily", priority: p === "" ? 1 : 0.7 }));
  if (isSupabaseConfigured) {
    const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
    const { data: ep } = await supabase.from("site_settings").select("value").eq("key", "elas_protegidas").maybeSingle();
    if ((ep?.value as { publicado?: string } | null)?.publicado === "sim") {
      out.push({ url: `${SITE_URL}/elas-protegidas`, changeFrequency: "monthly", priority: 0.8 });
      for (const m of MODALITIES) out.push({ url: `${SITE_URL}/elas-protegidas/${m.slug}`, changeFrequency: "monthly", priority: 0.6 });
    }
    const { data } = await supabase.from("news").select("slug,updated_at").eq("status", "publicado").limit(500);
    for (const n of data ?? []) out.push({ url: `${SITE_URL}/noticias/${n.slug}`, lastModified: n.updated_at, priority: 0.6 });
  }
  return out;
}
