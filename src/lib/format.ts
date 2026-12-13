export function onlyDigits(v: string | null | undefined) {
  return (v ?? "").replace(/\D/g, "");
}

/** Normaliza telefone brasileiro para 55 + DDD + número. */
export function normalizePhone(v: string | null | undefined): string | null {
  let d = onlyDigits(v);
  if (!d) return null;
  if (d.length === 10 || d.length === 11) d = "55" + d;
  if (d.length < 12 || d.length > 13) return null;
  return d;
}

export function formatPhone(d: string | null | undefined) {
  if (!d) return "";
  const n = d.startsWith("55") && d.length >= 12 ? d.slice(2) : d;
  if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return d;
}

export function waLink(phone: string, text?: string) {
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${onlyDigits(phone)}${q}`;
}

export function formatDate(v: string | null | undefined, opts?: Intl.DateTimeFormatOptions) {
  if (!v) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + "T12:00:00") : new Date(v);
  return d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", ...(opts ?? { day: "2-digit", month: "short", year: "numeric" }) });
}

export function formatDateTime(v: string | null | undefined) {
  if (!v) return "";
  return new Date(v).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
}

/** Data (AAAA-MM-DD) daqui a N dias. */
export function isoDateFromNow(days = 0) {
  return new Date(new Date().getTime() + days * 86400000).toISOString().slice(0, 10);
}
export function isoNowMinusHours(h: number) {
  return new Date(new Date().getTime() - h * 3600000).toISOString();
}

export function slugify(v: string) {
  return v
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function instagramUrl(handle: string | null | undefined) {
  if (!handle) return null;
  if (handle.startsWith("http")) return handle;
  return `https://instagram.com/${handle.replace(/^@/, "")}`;
}

/** Aceita apenas links http(s) para evitar javascript: e afins. */
export function safeUrl(v: string | null | undefined) {
  if (!v) return null;
  if (v.startsWith("/")) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}
