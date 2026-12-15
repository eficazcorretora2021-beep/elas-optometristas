// Cores do site escolhidas no painel (Configurações → Cores do site).
// O site usa três famílias de cor (definidas em globals.css):
//   principal (azul-marinho) → navy-*   destaque (dourado) → gold-*   fundo (creme) → cream-*
// A partir de uma cor de cada família, geramos os tons mais claros e mais escuros.

export type Theme = { principal: string; destaque: string; fundo: string };

export const DEFAULT_THEME: Theme = { principal: "#0a1a33", destaque: "#c2a26a", fundo: "#fcfaf6" };

export const THEME_PRESETS: { name: string; theme: Theme }[] = [
  { name: "Azul e dourado (original)", theme: DEFAULT_THEME },
  { name: "Vinho e rosé", theme: { principal: "#4a1426", destaque: "#d79a9a", fundo: "#fcf7f6" } },
  { name: "Verde e dourado", theme: { principal: "#123528", destaque: "#c9a85c", fundo: "#f9faf5" } },
  { name: "Roxo e lilás", theme: { principal: "#2e1747", destaque: "#b9a0dc", fundo: "#faf8fc" } },
  { name: "Grafite e coral", theme: { principal: "#22262e", destaque: "#e58e72", fundo: "#faf9f7" } },
  { name: "Azul-petróleo e areia", theme: { principal: "#0d3640", destaque: "#d2b48c", fundo: "#f8faf9" } },
];

const HEX = /^#[0-9a-f]{6}$/i;
export const isHex = (v: unknown): v is string => typeof v === "string" && HEX.test(v);

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function toHex([r, g, b]: number[]) {
  return "#" + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
}
/** Mistura a cor com branco (amount > 0) ou preto (amount < 0). */
function mix(hex: string, amount: number) {
  const target = amount > 0 ? 255 : 0;
  const a = Math.abs(amount);
  return toHex(rgb(hex).map((c) => c + (target - c) * a));
}
/** Luminância relativa (0 = preto, 1 = branco). */
export function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Confere se a combinação continua legível. Devolve a mensagem de erro ou null. */
export function checkTheme(t: Theme): string | null {
  if (!isHex(t.principal) || !isHex(t.destaque) || !isHex(t.fundo)) return "Escolha as três cores.";
  if (luminance(t.principal) > 0.2) return "A cor principal precisa ser escura (ela é o fundo do topo e do rodapé, com letras claras).";
  if (luminance(t.fundo) < 0.75) return "A cor de fundo precisa ser bem clara, para o texto continuar legível.";
  if (luminance(t.destaque) < 0.18) return "A cor de destaque precisa ser mais clara (ela aparece nos botões, com letras escuras).";
  return null;
}

export function normalizeTheme(v: unknown): Theme {
  const t = (v ?? {}) as Partial<Theme>;
  const merged = {
    principal: isHex(t.principal) ? t.principal.toLowerCase() : DEFAULT_THEME.principal,
    destaque: isHex(t.destaque) ? t.destaque.toLowerCase() : DEFAULT_THEME.destaque,
    fundo: isHex(t.fundo) ? t.fundo.toLowerCase() : DEFAULT_THEME.fundo,
  };
  return checkTheme(merged) ? DEFAULT_THEME : merged;
}

/** Variáveis CSS que substituem as cores padrão do Tailwind (globals.css). */
export function themeVars(t: Theme): Record<string, string> {
  const p = t.principal, d = t.destaque, f = t.fundo;
  return {
    "--color-navy-950": mix(p, -0.5),
    "--color-navy-900": p,
    "--color-navy-800": mix(p, 0.07),
    "--color-navy-700": mix(p, 0.14),
    "--color-navy-600": mix(p, 0.26),
    "--color-navy-100": mix(p, 0.88),
    "--color-gold-700": mix(d, -0.26),
    "--color-gold-600": mix(d, -0.13),
    "--color-gold-500": d,
    "--color-gold-400": mix(d, 0.22),
    "--color-gold-300": mix(d, 0.45),
    "--color-gold-100": mix(d, 0.8),
    "--color-cream-50": f,
    "--color-cream-100": mix(f, -0.025),
    "--color-cream-200": mix(f, -0.06),
  };
}

export function themeCss(t: Theme) {
  if (t.principal === DEFAULT_THEME.principal && t.destaque === DEFAULT_THEME.destaque && t.fundo === DEFAULT_THEME.fundo) return "";
  const vars = Object.entries(themeVars(t)).map(([k, v]) => `${k}:${v}`).join(";");
  return `:root:root{${vars}}`;
}
