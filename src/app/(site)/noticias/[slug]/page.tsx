 
import type { Metadata } from "next";
import { SiteImg } from "@/components/SiteImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Badge, Container } from "@/components/ui/misc";
import { HIGHLIGHT_AREAS } from "@/lib/constants";
import { formatDate, formatDateTime, safeUrl } from "@/lib/format";

export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

async function getNews(slug: string) {
  if (!isSupabaseConfigured) return null;
  const supabase = createPublicClient()!;
  const { data } = await supabase.from("news").select("*").eq("slug", slug).eq("status", "publicado").maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const n = await getNews((await params).slug);
  if (!n) return { title: "Notícia não encontrada" };
  return {
    title: n.title,
    description: n.summary ?? undefined,
    alternates: { canonical: `/noticias/${n.slug}` },
    openGraph: { type: "article", title: n.title, description: n.summary ?? undefined, publishedTime: n.published_date ?? undefined },
  };
}

export default async function NewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const n = await getNews((await params).slug);
  if (!n) notFound();
  const source = safeUrl(n.source_url);
  const external = safeUrl(n.external_url);
  const cta = safeUrl(n.cta_url);
  return (
    <article className="pb-10">
      <div className="hero-bg text-cream-50">
        <Container className="max-w-3xl py-12">
          <div className="flex flex-wrap gap-2">
            {n.area && <Badge>{HIGHLIGHT_AREAS[n.area]?.title}</Badge>}
            {n.category && <Badge tone="navy">{n.category}</Badge>}
          </div>
          <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">{n.title}</h1>
          {n.summary && <p className="mt-4 text-lg text-cream-200/90">{n.summary}</p>}
          <p className="mt-4 text-sm text-gold-300">
            {n.published_date && <>Publicado em {formatDate(n.published_date, { day: "2-digit", month: "long", year: "numeric" })} · </>}
            Atualizado em {formatDateTime(n.updated_at)}
          </p>
        </Container>
      </div>
      <Container className="max-w-3xl">
        {n.image_url && (
          <figure className="-mt-2 mb-8 overflow-hidden rounded-2xl">
            <SiteImg src={n.image_url} alt={n.image_alt ?? ""} className="max-h-[420px] w-full object-cover" />
            {n.image_credit && <figcaption className="mt-1 text-xs text-slate-500">Imagem: {n.image_credit}</figcaption>}
          </figure>
        )}
        <div className="mt-8 whitespace-pre-line text-lg leading-relaxed text-slate-800">{n.body}</div>
        <aside className="card mt-10 space-y-2 p-5 text-sm">
          <p className="eyebrow">Fonte e verificação</p>
          <p>
            <span className="font-semibold">Fonte:</span>{" "}
            {source && source !== cta ? <a href={source} target="_blank" rel="noopener noreferrer" className="text-gold-700 underline">{n.source_name || source}</a> : n.source_name || "Não informada"}
          </p>
          {n.verified && n.verification_note && <p><span className="font-semibold">Verificação:</span> {n.verification_note}</p>}
          <div className="flex flex-wrap gap-2 pt-2">
            {cta && <a href={cta} className="btn-gold btn-sm" {...(cta.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{n.cta_label || "Saiba mais"}</a>}
            {external && external !== cta && <a href={external} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">Link externo</a>}
          </div>
        </aside>
        <Link href="/noticias" className="btn-ghost mt-6">← Todas as notícias</Link>
      </Container>
    </article>
  );
}
