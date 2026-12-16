// Ícones de linha das modalidades do ELAS PROTEGIDAS (mesmo estilo das ilustrações do site).
const PATHS: Record<string, React.ReactNode> = {
  escudo: (
    <>
      <path d="M32 6 52 13v15c0 14-9 24-20 30C21 52 12 42 12 28V13L32 6Z" />
      <path d="m23 31 6 6 12-13" />
    </>
  ),
  vida: (
    <>
      <path d="M32 50S12 38 12 24a10 10 0 0 1 20-3 10 10 0 0 1 20 3c0 14-20 26-20 26Z" />
      <path d="M20 29h7l3-6 4 12 3-6h7" />
    </>
  ),
  otica: (
    <>
      <path d="M10 26h44l-4-12H14l-4 12Z" />
      <path d="M12 26v24h40V26" />
      <circle cx="25" cy="38" r="5" />
      <circle cx="39" cy="38" r="5" />
      <path d="M30 38h4" />
    </>
  ),
  gabinete: (
    <>
      <rect x="10" y="12" width="44" height="34" rx="3" />
      <path d="M20 22h10M20 28h14M20 34h8" />
      <path d="M38 26c3-4 9-4 12 0-3 4-9 4-12 0Z" />
      <circle cx="44" cy="26" r="1.5" />
      <path d="M24 52h16M32 46v6" />
    </>
  ),
  residencial: (
    <>
      <path d="M8 30 32 10l24 20" />
      <path d="M14 26v26h36V26" />
      <path d="M27 52V38h10v14" />
    </>
  ),
  equipamentos: (
    <>
      <circle cx="22" cy="30" r="9" />
      <circle cx="42" cy="30" r="9" />
      <path d="M31 30h2M13 30H8M56 30h-5" />
      <path d="M22 39v13M42 39v13M16 52h32" />
    </>
  ),
  auto: (
    <>
      <path d="M10 40v-8l6-12h24l8 12h6v8" />
      <path d="M10 40h44" />
      <circle cx="20" cy="42" r="5" />
      <circle cx="44" cy="42" r="5" />
      <path d="M18 32h28" />
    </>
  ),
};

export function ProtegidasIcon({ name, className = "h-12 w-12" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {PATHS[name] ?? PATHS.escudo}
    </svg>
  );
}
