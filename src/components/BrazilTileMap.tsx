"use client";
import { useMemo, useState } from "react";
import { EDUCATION, REGIONS, STATES } from "@/lib/constants";

export type MapRow = { state: string; city: string; region: string; education: string; total: number };

// Mosaico do Brasil: cada estado ocupa uma posição aproximada da sua localização real.
const POS: Record<string, [number, number]> = {
  RR: [2, 0], AP: [4, 0],
  AM: [1, 1], PA: [3, 1], MA: [5, 1], CE: [6, 1], RN: [7, 1],
  AC: [0, 2], RO: [2, 2], TO: [4, 2], PI: [5, 2], PB: [7, 2],
  MT: [3, 3], BA: [5, 3], PE: [6, 3], AL: [7, 3],
  GO: [4, 4], DF: [5, 4], SE: [7, 4],
  MS: [3, 5], MG: [5, 5], ES: [6, 5],
  SP: [4, 6], RJ: [5, 6],
  PR: [4, 7],
  SC: [4, 8],
  RS: [4, 9],
};

export function BrazilTileMap({ rows }: { rows: MapRow[] }) {
  const [region, setRegion] = useState("");
  const [education, setEducation] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = useMemo(
    () => rows.filter((r) => (!region || r.region === region) && (!education || r.education === education)),
    [rows, region, education],
  );
  const byState = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of filtered) m[r.state] = (m[r.state] ?? 0) + Number(r.total);
    return m;
  }, [filtered]);
  const max = Math.max(1, ...Object.values(byState));
  const total = Object.values(byState).reduce((a, b) => a + b, 0);
  const cities = useMemo(() => {
    if (!selected) return [];
    const m: Record<string, number> = {};
    for (const r of filtered.filter((r) => r.state === selected)) m[r.city] = (m[r.city] ?? 0) + Number(r.total);
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [filtered, selected]);
  const S = 54;

  return (
    <div className="grid gap-8 lg:grid-cols-[auto_1fr]">
      <div>
        <div className="mb-4 flex flex-wrap gap-2">
          <select value={region} onChange={(e) => setRegion(e.target.value)} className="field-input w-auto" aria-label="Filtrar por região">
            <option value="">Todas as regiões</option>
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
          <select value={education} onChange={(e) => setEducation(e.target.value)} className="field-input w-auto" aria-label="Filtrar por formação">
            <option value="">Todas as formações</option>
            {Object.entries(EDUCATION).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <svg viewBox={`0 0 ${8 * S + 4} ${10 * S + 4}`} className="w-full max-w-md" role="group" aria-label="Mapa em mosaico dos estados do Brasil">
          {STATES.map((s) => {
            const [c, r] = POS[s.uf];
            const n = byState[s.uf] ?? 0;
            const dim = region && s.region !== region;
            const alpha = n ? 0.25 + 0.75 * (n / max) : 0;
            return (
              <g key={s.uf} transform={`translate(${c * S + 2} ${r * S + 2})`} className="cursor-pointer" onClick={() => setSelected(s.uf)} role="button" tabIndex={0} aria-label={`${s.name}: ${n} integrante(s)`} onKeyDown={(e) => e.key === "Enter" && setSelected(s.uf)}>
                <rect width={S - 4} height={S - 4} rx="10" style={{ fill: n ? `color-mix(in srgb, var(--color-gold-500) ${Math.round(alpha * 100)}%, transparent)` : "var(--color-cream-100)", stroke: selected === s.uf ? "var(--color-navy-900)" : "var(--color-gold-300)" }} strokeWidth={selected === s.uf ? 3 : 1} opacity={dim ? 0.3 : 1} />
                <text x={(S - 4) / 2} y={22} textAnchor="middle" fontSize="13" fontWeight="700" style={{ fill: "var(--color-navy-900)" }}>{s.uf}</text>
                <text x={(S - 4) / 2} y={39} textAnchor="middle" fontSize="11" style={{ fill: "var(--color-navy-700)" }}>{n || ""}</text>
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-xs text-slate-500">Mapa em mosaico: cada quadrado representa um estado, na posição aproximada. Toque em um estado para ver as cidades.</p>
      </div>
      <div className="space-y-4">
        <div className="card p-5">
          <p className="eyebrow">Total exibido</p>
          <p className="font-display text-5xl text-navy-900">{total}</p>
          <p className="text-sm text-slate-600">integrantes que autorizaram aparecer no mapa</p>
        </div>
        <div className="card p-5">
          {selected ? (
            <>
              <p className="eyebrow">{STATES.find((s) => s.uf === selected)?.name}</p>
              {cities.length ? (
                <ul className="mt-3 divide-y divide-cream-200 text-sm">
                  {cities.map(([city, n]) => <li key={city} className="flex justify-between py-2"><span>{city}</span><span className="font-semibold">{n}</span></li>)}
                </ul>
              ) : <p className="mt-2 text-sm text-slate-600">Nenhuma integrante exibida neste estado com os filtros atuais.</p>}
            </>
          ) : <p className="text-sm text-slate-600">Selecione um estado no mapa.</p>}
        </div>
        <p className="text-xs text-slate-500">Mostramos apenas contagens por cidade e estado, somente de integrantes aprovadas que autorizaram. Nenhum nome, endereço ou localização precisa é exibido.</p>
      </div>
    </div>
  );
}
