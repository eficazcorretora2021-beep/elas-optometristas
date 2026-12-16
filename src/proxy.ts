import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { PREVIEW_COOKIE, sha256Hex } from "@/lib/preview";

// 1) Painel: renova a sessão e barra quem não está logada.
// 2) Site público: até o lançamento (Configurações → "Lançamento do site"), quem não é
//    da equipe do painel nem abriu o link de prévia vê a página "Em breve".
//    O formulário /cadastro fica sempre aberto.

const LAUNCH_TTL_MS = 30_000;
type Gate = { on: boolean; previewHash: string | null; protegidas: boolean };
let gateCache: { gate: Gate; at: number } | null = null;

/** Lê lancamento.mostrar_site e o resumo (hash) do link de prévia, guardados 30 s em memória. */
async function readGate(url: string, key: string): Promise<Gate> {
  if (gateCache && Date.now() - gateCache.at < LAUNCH_TTL_MS) return gateCache.gate;
  try {
    const res = await fetch(`${url}/rest/v1/site_settings?key=in.(lancamento,previa,elas_protegidas)&select=key,value`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(String(res.status));
    const rows = (await res.json()) as { key: string; value?: { mostrar_site?: string; hash?: string; publicado?: string } }[];
    const launch = rows.find((r) => r.key === "lancamento")?.value;
    const hash = rows.find((r) => r.key === "previa")?.value?.hash;
    const gate = {
      on: launch?.mostrar_site === "sim",
      previewHash: typeof hash === "string" && hash.length === 64 ? hash : null,
      protegidas: rows.find((r) => r.key === "elas_protegidas")?.value?.publicado === "sim",
    };
    gateCache = { gate, at: Date.now() };
    return gate;
  } catch {
    // Se o banco falhar, mantém o site fechado (mais seguro para a surpresa).
    return gateCache?.gate ?? { on: false, previewHash: null, protegidas: false };
  }
}


const ALWAYS_OPEN = ["/cadastro", "/em-breve", "/api", "/admin", "/previa"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;
  const path = request.nextUrl.pathname;
  const isAdmin = path === "/admin" || path.startsWith("/admin/");

  if (!isAdmin) {
    if (ALWAYS_OPEN.some((p) => path === p || path.startsWith(p + "/"))) return response;
    const gate = await readGate(url, key);
    // ELAS PROTEGIDAS ainda não aprovado: só a equipe logada do painel vê (homologação).
    const protegidasHidden = (path === "/elas-protegidas" || path.startsWith("/elas-protegidas/")) && !gate.protegidas;
    if (!protegidasHidden) {
      if (gate.on) return response;
      // Celular liberado pelo link secreto de prévia (Configurações → Lançamento do site).
      const preview = request.cookies.get(PREVIEW_COOKIE)?.value;
      if (preview && gate.previewHash && (await sha256Hex(preview)) === gate.previewHash) {
        response.headers.set("Cache-Control", "private, no-store");
        return response;
      }
    }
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
    // Site (ou ELAS PROTEGIDAS) ainda fechado: só a equipe ativa do painel vê.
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
