 
import { isBuildPhase } from "@/lib/env";
import Link from "next/link";
import { SiteImg } from "@/components/SiteImage";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { getSettings } from "@/lib/data";
import { HIGHLIGHT_AREAS, SLOGAN } from "@/lib/constants";
import { formatDate, instagramUrl, safeUrl } from "@/lib/format";
import { Container, EmptyState, NotConfigured, SectionHeader } from "@/components/ui/misc";
import { CourseCard, OpportunityCard, SupplierCard, TestimonialCard, type Course, type News, type Opportunity, type Supplier, type Testimonial } from "@/components/cards";

export const revalidate = 300;

async function loadHome() {
  if (!isSupabaseConfigured) return null;
  const supabase = createPublicClient()!;
  const newsCols = "id,slug,title,summary,image_url,image_alt,category,source_name,source_url,published_date,cta_label,cta_url,area,updated_at";
  const [highlights, news, opps, courses, suppliers, stories] = await Promise.all([
    supabase.from("news").select(newsCols).eq("status", "publicado").not("area", "is", null).order("published_date", { ascending: false }).order("updated_at", { ascending: false }),
    supabase.from("news").select(newsCols).eq("status", "publicado").order("published_date", { ascending: false }).limit(8),
    supabase.from("public_opportunities").select("*").eq("status", "publicada").order("urgent", { ascending: false }).order("created_at", { ascending: false }).limit(6),
    supabase.from("courses").select("*").eq("status", "publicado").order("start_date", { ascending: true, nullsFirst: false }).limit(3),
    supabase.from("suppliers").select("*").eq("status", "publicado").order("sponsored", { ascending: false }).order("name").limit(4),
    supabase.from("public_testimonials").select("*").order("reviewed_at", { ascending: false }).limit(3),
  ]);
  // Se o banco falhar, não gravamos uma página vazia no cache: o erro faz o
  // site continuar mostrando a última versão boa.
  const failed = [highlights, news, opps, courses, suppliers, stories].find((r) => r.error);
  if (failed && !isBuildPhase()) throw new Error("Falha ao ler o banco: " + failed.error!.message);
  const byArea: Record<string, News | undefined> = {};
  for (const n of (highlights.data ?? []) as News[]) if (n.area && !byArea[n.area]) byArea[n.area] = n;
  return {
    byArea,
    news: (news.data ?? []) as News[],
    opps: (opps.data ?? []) as Opportunity[],
    courses: (courses.data ?? []) as Course[],
    suppliers: (suppliers.data ?? []) as Supplier[],
    stories: (stories.data ?? []) as Testimonial[],
  };
}

const AREA_IMAGES: Record<string, string> = {
  analisar: "/imagens/temas/legislacao.svg",
  denunciar: "/imagens/temas/denuncia.svg",
  conhecer: "/imagens/temas/participacao.svg",
};

export default async function Home() {
  const [data, settings] = await Promise.all([loadHome(), getSettings()]);
  const inst = settings.institucional;
  const ig = settings.redes_sociais.instagram_url || instagramUrl(settings.redes_sociais.instagram_usuario);

  return (
    <>
      {/* HERO */}
      <section className="hero-bg relative overflow-hidden text-cream-50">
        <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="eyebrow text-gold-400">Rede Nacional de Mulheres Optometristas</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.05] min-[400px]:text-5xl sm:text-6xl lg:text-7xl">
              ELAS <span className="text-gold-400">OPTOMETRISTAS</span>
            </h1>
            <p className="mt-5 font-display text-2xl italic text-gold-300 sm:text-3xl">{SLOGAN}</p>
            <p className="mt-5 max-w-xl text-base text-cream-200/85 sm:text-lg">
              {inst.apresentacao ||
                "Uma rede nacional e independente que une mulheres da Optometria de todo o Brasil para compartilhar oportunidades, conhecimento, experiências e acompanhar juntas os debates da profissão."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/comunidade" className="btn-gold px-6 py-3 text-base">Faça parte da comunidade</Link>
              <Link href="/oportunidades" className="btn-outline-light px-6 py-3 text-base">Ver oportunidades</Link>
            </div>
          </div>
          <SiteImg src="/imagens/hero.svg" alt="Ilustração de um olhar cercado por uma rede de pontos conectados" className="mx-auto w-full max-w-md lg:max-w-none" />
        </Container>
      </section>

      {/* ÚLTIMAS NOTÍCIAS: os três destaques e, abaixo, outras notícias recentes (sem repetir) */}
      <section className="pt-14 pb-4" aria-label="Últimas notícias">
        <Container>
          <SectionHeader eyebrow="Informação com fonte" title="Últimas notícias" action={<Link href="/noticias" className="btn-outline">Todas as notícias</Link>} />
          {!data && <NotConfigured />}
          {(() => {
            // Destaques e demais notícias num só bloco: todos os cartões do mesmo tamanho,
            // lado a lado no computador (4 por linha) e um embaixo do outro no celular.
            const shown = new Set(Object.values(data?.byArea ?? {}).filter(Boolean).map((n) => n!.id));
            const others = (data?.news ?? []).filter((n) => !shown.has(n.id)).slice(0, 4);
            const items: { key: string; n: (typeof others)[number] | null | undefined; area?: (typeof HIGHLIGHT_AREAS)[keyof typeof HIGHLIGHT_AREAS] ; fallbackImg?: string }[] = [
              ...Object.entries(HIGHLIGHT_AREAS).map(([key, area]) => ({ key, n: data?.byArea[key], area, fallbackImg: AREA_IMAGES[key] })),
              ...others.map((n) => ({ key: n.id, n })),
            ];
            return (
              <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {items.map(({ key, n, area, fallbackImg }) => {
                  const cta = safeUrl(n?.cta_url) ?? (n ? `/noticias/${n.slug}` : null);
                  return (
                    <article key={key} className="card flex h-full flex-col overflow-hidden">
                      <div className="relative aspect-[16/9] bg-navy-900">
                        <SiteImg src={n?.image_url || fallbackImg || "/imagens/temas/noticias.svg"} alt={n?.image_alt ?? ""} className="h-full w-full object-cover" />
                        {/* O nome do destaque já aparece na imagem; fica só para leitores de tela. */}
                        {area && <span className="sr-only">{area.title}</span>}
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-5">
                        {n ? (
                          <>
                            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                              {n.category && <span className="font-semibold text-gold-700">{n.category}</span>}
                              {n.published_date && <time>{formatDate(n.published_date)}</time>}
                            </div>
                            <h3 className="text-lg font-semibold leading-snug text-navy-900">
                              <Link href={`/noticias/${n.slug}`} className="hover:text-gold-700">{n.title}</Link>
                            </h3>
                            {n.summary && <p className="line-clamp-4 text-sm text-slate-600">{n.summary}</p>}
                            {n.source_name && (
                              <p className="text-xs text-slate-500">
                                Fonte:{" "}
                                {/* Se a fonte e o botão levam ao mesmo endereço, o link fica só no botão. */}
                                {safeUrl(n.source_url) && safeUrl(n.source_url) !== cta ? (
                                  <a href={n.source_url!} target="_blank" rel="noopener noreferrer" className="underline">{n.source_name}</a>
                                ) : n.source_name}
                              </p>
                            )}
                            <div className="mt-auto flex flex-wrap gap-2 pt-3">
                              {cta && (
                                <a href={cta} className="btn-navy btn-sm" {...(cta.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                                  {n.cta_label || "Saiba mais"}
                                </a>
                              )}
                              <Link href={`/noticias/${n.slug}`} className="btn-ghost btn-sm">Ler completo</Link>
                            </div>
                          </>
                        ) : (
                          <p className="text-sm text-slate-500">{area?.tagline}. Em breve, novo conteúdo verificado.</p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            );
          })()}
        </Container>
      </section>

      {/* APRESENTAÇÃO */}
      <section className="py-16">
        <Container className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
          <SiteImg src="/imagens/temas/comunidade.svg" alt="Ilustração de mulheres conectadas em rede" className="mx-auto w-full max-w-sm rounded-3xl" />
          <div>
            <p className="eyebrow">Quem somos</p>
            <h2 className="mt-2 text-3xl font-semibold text-navy-900 sm:text-4xl">Juntas, enxergamos mais longe.</h2>
            <p className="mt-4 text-slate-700">
              {inst.missao || "Fortalecer a presença feminina na Optometria brasileira por meio da informação confiável, da troca de oportunidades e da união entre profissionais."}
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ["Oportunidades", "Diárias, vagas fixas, plantões e campanhas em todo o país."],
                ["Informação verificada", "Notícias com fonte e debates responsáveis."],
                ["Capacitação", "Cursos, congressos e workshops selecionados."],
                ["Rede de apoio", "Histórias reais e contato entre profissionais."],
              ].map(([t, d]) => (
                <li key={t} className="rounded-xl border border-cream-200 bg-white p-4">
                  <p className="font-display text-lg font-semibold text-navy-900">{t}</p>
                  <p className="text-sm text-slate-600">{d}</p>
                </li>
              ))}
            </ul>
            <Link href="/sobre" className="btn-outline mt-6">Conheça a rede</Link>
          </div>
        </Container>
      </section>

      {/* OPORTUNIDADES */}
      <section className="bg-cream-100 py-16">
        <Container>
          <SectionHeader eyebrow="Mural nacional" title="Oportunidades recentes" description="Vagas e trabalhos para profissionais da Optometria, revisados pela equipe antes de publicar." action={<div className="flex gap-2"><Link href="/oportunidades" className="btn-navy">Ver todas</Link><Link href="/oportunidades/nova" className="btn-outline">Divulgar vaga</Link></div>} />
          {data && data.opps.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.opps.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
          ) : (
            <EmptyState title="Nenhuma oportunidade publicada no momento" description="Conhece uma vaga? Envie para o mural. A equipe revisa antes de publicar." action={<Link href="/oportunidades/nova" className="btn-gold btn-sm">Divulgar oportunidade</Link>} />
          )}
        </Container>
      </section>

      {/* CURSOS */}
      <section className="bg-navy-900 py-16 text-cream-50">
        <Container>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-gold-400">Capacitação</p>
              <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Cursos e capacitações</h2>
            </div>
            <Link href="/cursos" className="btn-outline-light">Ver catálogo</Link>
          </div>
          {data && data.courses.length > 0 ? (
            <div className="grid gap-5 text-ink sm:grid-cols-2 lg:grid-cols-3">{data.courses.map((c) => <CourseCard key={c.id} c={c} />)}</div>
          ) : (
            <p className="text-cream-200/80">O catálogo de cursos está sendo preparado. Instituições podem sugerir cursos pela página de contato.</p>
          )}
        </Container>
      </section>

      {/* FORNECEDORES */}
      <section className="py-16">
        <Container>
          <SectionHeader eyebrow="Diretório" title="Fornecedores e equipamentos" action={<Link href="/fornecedores" className="btn-outline">Ver diretório</Link>} />
          {data && data.suppliers.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{data.suppliers.map((s) => <SupplierCard key={s.id} s={s} />)}</div>
          ) : (
            <EmptyState title="Diretório em formação" description="Empresas do segmento podem solicitar inclusão pela página de contato." action={<Link href="/contato" className="btn-outline btn-sm">Falar com a equipe</Link>} />
          )}
        </Container>
      </section>

      {/* HISTÓRIAS */}
      <section className="bg-cream-100 py-16">
        <Container>
          <SectionHeader eyebrow="Elas fazem a diferença" title="Histórias que fortalecem nossa profissão" action={<div className="flex gap-2"><Link href="/historias" className="btn-navy">Ler histórias</Link><Link href="/historias/enviar" className="btn-outline">Contar a minha</Link></div>} />
          {data && data.stories.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-3">{data.stories.map((t) => <TestimonialCard key={t.id} t={t} />)}</div>
          ) : (
            <EmptyState title="Sua história pode ser a primeira" description="Todas as histórias são publicadas somente com autorização e após aprovação." action={<Link href="/historias/enviar" className="btn-gold btn-sm">Compartilhar minha história</Link>} />
          )}
        </Container>
      </section>

      {/* INSTAGRAM + CONTATO */}
      <section className="py-16">
        <Container className="grid gap-6 md:grid-cols-2">
          <div className="card flex items-center gap-6 p-6 sm:p-8">
            <SiteImg src="/imagens/temas/instagram.svg" alt="" className="h-24 w-24 rounded-2xl" />
            <div>
              <p className="eyebrow">Instagram</p>
              <h2 className="mt-1 text-2xl font-semibold text-navy-900">Acompanhe a rede</h2>
              {ig ? (
                <a href={ig} target="_blank" rel="noopener noreferrer" className="btn-gold btn-sm mt-3">
                  {settings.redes_sociais.instagram_usuario ? `@${settings.redes_sociais.instagram_usuario.replace(/^@/, "")}` : "Abrir Instagram"}
                </a>
              ) : (
                <p className="mt-2 text-sm text-slate-600">Nosso perfil oficial será divulgado em breve.</p>
              )}
            </div>
          </div>
          <div className="card flex items-center gap-6 p-6 sm:p-8">
            <SiteImg src="/imagens/temas/contato.svg" alt="" className="h-24 w-24 rounded-2xl" />
            <div>
              <p className="eyebrow">Contato</p>
              <h2 className="mt-1 text-2xl font-semibold text-navy-900">Fale com a equipe</h2>
              <p className="mt-1 text-sm text-slate-600">Dúvidas, parcerias, sugestões e imprensa.</p>
              <Link href="/contato" className="btn-navy btn-sm mt-3">Enviar mensagem</Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
