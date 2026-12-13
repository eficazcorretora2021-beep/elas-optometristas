// Configuração do adaptador OpenNext para Cloudflare Workers.
// Páginas públicas são geradas e guardadas no KV por até 60 s (ISR), para gastar
// pouca CPU por visita (o plano gratuito permite 10 ms de CPU por requisição).
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  queue: memoryQueue,
});
