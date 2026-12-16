import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// 1) Painel: renova a sessão e barra quem não está logada.
// 2) Site público: até o lançamento (Configurações → "Lançamento do site"), quem não é
//    da equipe do painel vê a página "Em breve". O formulário /cadastro fica sempre aberto.

const LAUNCH_TTL_MS = 30_000;
let launchCache: { on: boolean; at: number } | null = null;

/** Lê site_settings.lancamento.mostrar_site (guardado por 30 s em memória). */
async function siteLaunched(url: string, key: string): Promise<boolean> {
  if (launchCache && Date.now() - launchCache.at < LAUNCH_TTL_MS) return launchCache.on;
  try {
    const res = await fetch(`${url}/rest/v1/site_settings?key=eq.lancamento&select=value`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(String(res.status));
    const rows = (await res.json()) as { value?: { mostrar_site?: string } }[];
    const on = rows[0]?.value?.mostrar_site === "sim";
    launchCache = { on, at: Date.now() };
    return on;
  } catch {
    // Se o banco falhar, mantém o site fechado (mais seguro para a surpresa).
    return launchCache?.on ?? false;
  }
}

const ALWAYS_OPEN = ["/cadastro", "/em-breve", "/api", "/admin"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;
  const path = request.nextUrl.pathname;
  const isAdmin = path === "/admin" || path.startsWith("/admin/");

  if (!isAdmin) {
    if (ALWAYS_OPEN.some((p) => path === p || path.startsWith(p + "/"))) return response;
    if (await siteLaunched(url, key)) return response;
  }

  const hasSession = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!isAdmin && !hasSession) return comingSoon(request);

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();

  if (!isAdmin) {
    // Site ainda fechado: só a equipe ativa do painel vê o site completo.
    const uid = data?.claims?.sub;
    if (!uid) return comingSoon(request, response);
    const { data: profile } = await supabase.from("profiles").select("role,active").eq("id", uid).maybeSingle();
    if (!profile?.active || !profile.role) return comingSoon(request, response);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const isPublicAdmin =
    path.startsWith("/admin/login") || path.startsWith("/admin/recuperar-senha") || path.startsWith("/admin/auth");
  if (!data?.claims && !isPublicAdmin) {
    const to = request.nextUrl.clone();
    to.pathname = "/admin/login";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return response;
}

function comingSoon(request: NextRequest, carry?: NextResponse) {
  const to = request.nextUrl.clone();
  to.pathname = "/em-breve";
  to.search = "";
  const res = NextResponse.rewrite(to);
  carry?.cookies.getAll().forEach((c) => res.cookies.set(c));
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}

export const config = {
  // Tudo, menos arquivos internos do Next e arquivos com extensão (imagens, ícones, robots.txt...).
  matcher: ["/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)"],
};
