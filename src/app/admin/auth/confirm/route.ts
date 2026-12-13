import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Recebe links de recuperação de senha e convites enviados por e-mail.
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const token_hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next") ?? "/admin/conta";
  const next = nextParam.startsWith("/admin") ? nextParam : "/admin/conta";
  const supabase = await createClient();
  let ok = false;
  if (token_hash && type) ok = !(await supabase.auth.verifyOtp({ type, token_hash })).error;
  else if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  const to = url.clone();
  to.search = "";
  to.pathname = ok ? next : "/admin/login";
  if (ok) to.searchParams.set("definir_senha", "1");
  else to.searchParams.set("erro", "link");
  return NextResponse.redirect(to);
}
