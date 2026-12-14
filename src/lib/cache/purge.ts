import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PURGE_KEY } from "./keys";

type D1 = { prepare(sql: string): { bind(...v: unknown[]): { run(): Promise<unknown> } } };

/**
 * Apaga o cache das páginas públicas no D1, para que a próxima visita já mostre
 * o conteúdo novo (em vez de esperar os 5 minutos do cache).
 */
export async function purgeSiteCache() {
  try {
    const db = (getCloudflareContext().env as unknown as Record<string, D1 | undefined>).NEXT_INC_CACHE_D1;
    if (!db) return;
    await db.prepare("DELETE FROM isr_cache WHERE k <> ?1").bind(PURGE_KEY).run();
    await db
      .prepare(
        "INSERT INTO isr_cache (k, v, last_modified) VALUES (?1, '{}', ?2) " +
          "ON CONFLICT(k) DO UPDATE SET last_modified = excluded.last_modified",
      )
      .bind(PURGE_KEY, Date.now())
      .run();
  } catch (e) {
    // Fora da Cloudflare (desenvolvimento local) não há D1: o cache expira sozinho.
    console.error("Não foi possível limpar o cache das páginas", e);
  }
}
