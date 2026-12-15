import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/env";
import { SITE_NAME, SLOGAN } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { normalizeTheme, themeCss } from "@/lib/theme";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

// Configurações do site (rodapé, SEO) são relidas do banco a cada 5 minutos.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const description =
    "Rede nacional independente de mulheres optometristas: oportunidades, notícias, cursos, fornecedores e histórias que fortalecem a profissão.";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${SITE_NAME} | ${SLOGAN}`, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    keywords: ["optometria", "optometrista", "mulheres optometristas", "vagas optometria", "cursos optometria", "PL 5471/2026"],
    alternates: { canonical: "/" },
    openGraph: { type: "website", locale: "pt_BR", siteName: SITE_NAME, title: SITE_NAME, description: SLOGAN },
    twitter: { card: "summary_large_image", title: SITE_NAME, description: SLOGAN },
    verification: s.seo.google_site_verification ? { google: s.seo.google_site_verification } : undefined,
    robots: { index: true, follow: true },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const t = normalizeTheme((await getSettings()).tema);
  return { themeColor: t.principal, width: "device-width", initialScale: 1 };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Cores escolhidas no painel (Configurações → Cores do site).
  const settings = await getSettings();
  const css = themeCss(normalizeTheme(settings.tema));
  // Contagem de visitas (Cloudflare Web Analytics): sem cookies e sem dados pessoais.
  const cfToken = /^[0-9a-f]{32}$/.test(settings.seo.analytics_id ?? "") ? settings.seo.analytics_id : null;
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen">
        {css && <style id="cores-do-site" dangerouslySetInnerHTML={{ __html: css }} />}
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
          Pular para o conteúdo
        </a>
        {children}
        {cfToken && (
          <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: cfToken })} />
        )}
      </body>
    </html>
  );
}
