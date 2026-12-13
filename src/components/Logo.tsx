/**
 * Logotipo ELAS OPTOMETRISTAS (símbolo: perfil feminino e olho, em azul e dourado).
 * Arquivos em public/marca/: simbolo.png, logo-elas-optometristas.png (fundo branco)
 * e logo-elas-optometristas-transparente.png.
 */
export function LogoMark({ className = "h-10", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/marca/simbolo.png" alt="Símbolo ELAS OPTOMETRISTAS" width={360} height={203} className={`${className} w-auto`} />
  );
  // Em fundo escuro o azul do símbolo some: usamos um selo claro atrás.
  if (tone === "light") return <span className="inline-flex rounded-xl bg-cream-50 px-2 py-1">{img}</span>;
  return img;
}

export function Logo({ tone = "dark", compact = false }: { tone?: "dark" | "light"; compact?: boolean }) {
  const text = tone === "dark" ? "text-navy-900" : "text-cream-50";
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={compact ? "h-8" : "h-10"} tone={tone} />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.05rem] font-semibold tracking-[0.14em] ${text}`}>
          ELAS <span className="text-gold-500">OPTOMETRISTAS</span>
        </span>
        {!compact && (
          <span className={`mt-1 text-[0.6rem] uppercase tracking-[0.28em] ${tone === "dark" ? "text-slate-500" : "text-gold-300"}`}>
            Rede Nacional de Mulheres Optometristas
          </span>
        )}
      </span>
    </span>
  );
}
