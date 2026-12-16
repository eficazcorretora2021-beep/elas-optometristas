import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL } from "@/lib/env";
import { PREVIEW_COOKIE, PREVIEW_MAX_AGE, sha256Hex } from "@/lib/preview";

export const dynamic = "force-dynamic";

// Link secreto de prévia: libera o site completo neste aparelho antes do lançamento.
export async function GET(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const to = request.nextUrl.clone();
  to.search = "";
  let ok = false;
  if (/^[A-Za-z0-9_-]{20,100}$/.test(token)) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?key=eq.previa&select=value`, {
      headers: { apikey: SUPABASE_PUBLIC_KEY, Authorization: `Bearer ${SUPABASE_PUBLIC_KEY}` },
      cache: "no-store",
    }).catch(() => null);
    const rows = res?.ok ? ((await res.json()) as { value?: { hash?: string } }[]) : [];
    const hash = rows[0]?.value?.hash;
    ok = Boolean(hash) && (await sha256Hex(token)) === hash;
  }
  to.pathname = ok ? "/" : "/em-breve";
  const out = NextResponse.redirect(to);
  out.headers.set("Cache-Control", "no-store");
  out.headers.set("Referrer-Policy", "no-referrer");
  if (ok) {
    out.cookies.set(PREVIEW_COOKIE, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: PREVIEW_MAX_AGE });
  }
  return out;
}
