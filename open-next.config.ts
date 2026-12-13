// Configuração do adaptador OpenNext para Cloudflare Workers.
// Páginas públicas são geradas e guardadas no D1 por até 5 min (ISR), para gastar
// pouca CPU por visita (o plano gratuito permite 10 ms de CPU por requisição).
//
// Na Cloudflare (Workers Builds) os comandos padrão funcionam sem ajuste:
//   Build:  npm run build      -> opennextjs-cloudflare build (que roda "next build")
//   Deploy: npx wrangler deploy -> publica .open-next/worker.js (ver wrangler.jsonc)
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import d1IncrementalCache from "./src/lib/cache/d1-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

const config = defineCloudflareConfig({
  incrementalCache: d1IncrementalCache,
  queue: memoryQueue,
});

// "npm run build" chama o OpenNext; o Next em si roda por este comando (evita laço).
export default { ...config, buildCommand: "npx next build" };
