import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SITE_URL, SUPABASE_PUBLIC_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/noticias", "/oportunidades", "/cursos", "/fornecedores", "/historias", "/comunidade", "/mapa", "/agenda", "/contato", "/sobre", "/privacidade", "/termos"];
  const out: MetadataRoute.Sitemap = pages.map((p) => ({ url: SITE_URL + p, changeFrequency: "daily", priority: p === "" ? 1 : 0.7 }));
  if (isSupabaseConfigured) {
    const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
    const { data } = await supabase.from("news").select("slug,updated_at").eq("status", "publicado").limit(500);
    for (const n of data ?? []) out.push({ url: `${SITE_URL}/noticias/${n.slug}`, lastModified: n.updated_at, priority: 0.6 });
  }
  return out;
}
