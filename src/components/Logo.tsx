/**
 * Logotipo original ELAS OPTOMETRISTAS.
 * Um olhar em forma de amêndoa (a visão), cílios delicados (o olhar feminino)
 * e uma íris com anéis concêntricos que lembram as lentes de prova da Optometria.
 */
export function LogoMark({ className = "h-10 w-10", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const gold = "#C2A26A";
  const iris = tone === "dark" ? "#0A1A33" : "#FCFAF6";
  const pupil = tone === "dark" ? "#FCFAF6" : "#0A1A33";
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Símbolo ELAS OPTOMETRISTAS">
      <circle cx="32" cy="32" r="30.5" fill="none" stroke={gold} strokeWidth="1.2" opacity="0.55" />
      {/* cílios */}
      <path d="M22 19.5 L19.5 14.5 M32 17 L32 11.5 M42 19.5 L44.5 14.5" stroke={gold} strokeWidth="1.8" strokeLinecap="round" />
      {/* contorno do olho */}
      <path d="M8 33 C 17 20, 47 20, 56 33 C 47 46, 17 46, 8 33 Z" fill="none" stroke={gold} strokeWidth="2.2" strokeLinejoin="round" />
      {/* íris com anéis de lente */}
      <circle cx="32" cy="33" r="10" fill={iris} stroke={gold} strokeWidth="1.6" />
      <circle cx="32" cy="33" r="6.4" fill="none" stroke={gold} strokeWidth="0.9" opacity="0.8" />
      <circle cx="32" cy="33" r="3.2" fill={gold} />
      <circle cx="34.6" cy="30.4" r="1.4" fill={pupil} />
    </svg>
  );
}

export function Logo({ tone = "dark", compact = false }: { tone?: "dark" | "light"; compact?: boolean }) {
  const text = tone === "dark" ? "text-navy-900" : "text-cream-50";
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={compact ? "h-9 w-9" : "h-11 w-11"} tone={tone} />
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
