// Cache das páginas públicas (ISR) guardado no D1 da Cloudflare.
//
// Por que não o KV: o plano grátis do KV aceita só 1.000 gravações por dia e cada
// publicação já gastava parte disso (erro 10048). O D1 grátis aceita 100.000
// gravações por dia.
//
// Como funciona:
// - Leitura: primeiro o D1 (versão mais nova da página); se não houver, a versão
//   gerada na publicação, que fica nos arquivos estáticos do Worker (sem gravar nada).
// - Gravação: quando uma página passa de 5 min, ela é refeita e gravada no D1.
//
// O nome abaixo é o mesmo do cache de arquivos estáticos do OpenNext, para que a
// publicação apenas copie as páginas geradas para os arquivos (nenhuma gravação remota).
import { getCloudflareContext } from "@opennextjs/cloudflare";
import staticAssetsCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";
import type {
  CacheEntryType,
  CacheValue,
  IncrementalCache,
  WithLastModified,
} from "@opennextjs/aws/types/overrides.js";

type D1 = {
  prepare(sql: string): {
    bind(...v: unknown[]): { first<T>(): Promise<T | null>; run(): Promise<unknown> };
  };
};

const BINDING = "NEXT_INC_CACHE_D1";
const buildId = () => process.env.OPEN_NEXT_BUILD_ID ?? "no-build-id";
const dbKey = (key: string, type: string = "cache") => `${buildId()}/${type}/${key}`;
const db = () => (getCloudflareContext().env as unknown as Record<string, D1 | undefined>)[BINDING];

class D1IncrementalCache implements IncrementalCache {
  name = staticAssetsCache.name;

  async get<T extends CacheEntryType = "cache">(
    key: string,
    cacheType?: T,
  ): Promise<WithLastModified<CacheValue<T>> | null> {
    const d = db();
    if (d) {
      try {
        const row = await d
          .prepare("SELECT v, last_modified FROM isr_cache WHERE k = ?1")
          .bind(dbKey(key, cacheType))
          .first<{ v: string; last_modified: number }>();
        if (row) return { value: JSON.parse(row.v) as CacheValue<T>, lastModified: row.last_modified };
      } catch (e) {
        console.error("Cache D1: falha ao ler", e);
      }
    }
    return staticAssetsCache.get(key, cacheType);
  }

  async set<T extends CacheEntryType = "cache">(key: string, value: CacheValue<T>, cacheType?: T) {
    const d = db();
    if (!d) return;
    try {
      await d
        .prepare(
          "INSERT INTO isr_cache (k, v, last_modified) VALUES (?1, ?2, ?3) " +
            "ON CONFLICT(k) DO UPDATE SET v = excluded.v, last_modified = excluded.last_modified",
        )
        .bind(dbKey(key, cacheType), JSON.stringify(value), Date.now())
        .run();
      // De vez em quando, apaga páginas de publicações antigas.
      if (Math.random() < 0.05) {
        await d.prepare("DELETE FROM isr_cache WHERE k NOT LIKE ?1").bind(`${buildId()}/%`).run();
      }
    } catch (e) {
      console.error("Cache D1: falha ao gravar", e);
    }
  }

  async delete(key: string) {
    const d = db();
    if (!d) return;
    try {
      await d.prepare("DELETE FROM isr_cache WHERE k = ?1").bind(dbKey(key, "cache")).run();
    } catch (e) {
      console.error("Cache D1: falha ao apagar", e);
    }
  }
}

export default new D1IncrementalCache();
