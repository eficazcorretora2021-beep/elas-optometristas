/** Ilustrações padrão do site. A administradora pode trocar cada uma pelo painel (Imagens). */
export const BUILTIN_IMAGES: { path: string; label: string }[] = [
  { path: "/imagens/hero.svg", label: "Capa da página inicial" },
  { path: "/imagens/temas/legislacao.svg", label: "Destaque “Vamos analisar” / legislação" },
  { path: "/imagens/temas/denuncia.svg", label: "Destaque “Vamos denunciar” / página de relatos" },
  { path: "/imagens/temas/participacao.svg", label: "Destaque “Vamos conhecer esse assunto”" },
  { path: "/imagens/temas/audiencia.svg", label: "Audiência pública" },
  { path: "/imagens/temas/comunidade.svg", label: "Comunidade / Quem somos" },
  { path: "/imagens/temas/noticias.svg", label: "Notícias (topo e notícias sem foto)" },
  { path: "/imagens/temas/oportunidades.svg", label: "Oportunidades" },
  { path: "/imagens/temas/cursos.svg", label: "Cursos (topo e cursos sem foto)" },
  { path: "/imagens/temas/fornecedores.svg", label: "Fornecedores (topo e fornecedores sem logo)" },
  { path: "/imagens/temas/historias.svg", label: "Histórias" },
  { path: "/imagens/temas/mapa.svg", label: "Mapa" },
  { path: "/imagens/temas/agenda.svg", label: "Agenda" },
  { path: "/imagens/temas/contato.svg", label: "Contato" },
  { path: "/imagens/temas/instagram.svg", label: "Instagram (página inicial)" },
  { path: "/imagens/temas/privacidade.svg", label: "Meus dados (LGPD)" },
];
export const BUILTIN_PATHS = new Set(BUILTIN_IMAGES.map((i) => i.path));

export type ImageOverrides = Record<string, string>;

/** Troca o caminho de uma ilustração padrão pela imagem escolhida no painel, se houver. */
export function resolveImage(src: string | null | undefined, overrides: ImageOverrides): string | undefined {
  if (!src) return undefined;
  return overrides[src] || src;
}
