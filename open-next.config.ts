// Configuração do adaptador OpenNext para Cloudflare Workers.
// Páginas públicas são geradas e guardadas no KV por até 5 min (ISR), para gastar
// pouca CPU por visita (o plano gratuito permite 10 ms de CPU por requisição).
//
// Na Cloudflare (Workers Builds) os comandos padrão funcionam sem ajuste:
//   Build:  npm run build      -> opennextjs-cloudflare build (que roda "next build")
//   Deploy: npx wrangler deploy -> publica .open-next/worker.js (ver wrangler.jsonc)
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

const config = defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  queue: memoryQueue,
});

// "npm run build" chama o OpenNext; o Next em si roda por este comando (evita laço).
export default { ...config, buildCommand: "npx next build" };
