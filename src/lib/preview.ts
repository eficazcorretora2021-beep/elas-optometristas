// Link secreto de prévia do site (antes do lançamento).
// No banco fica só o resumo (SHA-256) do código; o código em si existe só no link.
export const PREVIEW_COOKIE = "eo_previa";
export const PREVIEW_MAX_AGE = 60 * 60 * 24 * 365; // 1 ano

export async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
