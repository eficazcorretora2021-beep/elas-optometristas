"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";

export const NAV = [
  { href: "/", label: "Início" },
  { href: "/noticias", label: "Notícias" },
  { href: "/oportunidades", label: "Oportunidades" },
  { href: "/cursos", label: "Cursos" },
  { href: "/fornecedores", label: "Fornecedores" },
  { href: "/historias", label: "Histórias" },
  { href: "/comunidade", label: "Comunidade" },
  { href: "/contato", label: "Contato" },
];

const PROTEGIDAS = { href: "/elas-protegidas", label: "ELAS PROTEGIDAS" };

export function Header({ protegidas = false }: { protegidas?: boolean }) {
  // ELAS PROTEGIDAS entra no menu (antes de "Contato") depois que é aprovado em Configurações.
  const nav = protegidas ? [...NAV.slice(0, -1), PROTEGIDAS, NAV[NAV.length - 1]] : NAV;
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200/70 bg-cream-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Página inicial ELAS OPTOMETRISTAS" className="shrink-0">
          <span className="hidden sm:inline"><Logo /></span>
          <span className="sm:hidden"><Logo compact /></span>
        </Link>
        <nav className="hidden xl:block" aria-label="Menu principal">
          <ul className="flex items-center gap-0.5 2xl:gap-1">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`whitespace-nowrap rounded-full px-2 py-2 text-sm transition 2xl:px-3 ${active(n.href) ? "bg-navy-900 text-cream-50" : "text-navy-800 hover:bg-cream-200"}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/comunidade" className="btn-gold btn-sm hidden sm:inline-flex xl:hidden">Faça parte</Link>
          <button
            type="button"
            className="rounded-full border border-cream-200 p-2 text-navy-900 xl:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-mobile" className="border-t border-cream-200 bg-cream-50 xl:hidden" aria-label="Menu principal">
          <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-1 px-4 py-3">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-sm ${active(n.href) ? "bg-navy-900 text-cream-50" : "text-navy-800 hover:bg-cream-200"}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="col-span-2 pt-1">
              <Link href="/comunidade" onClick={() => setOpen(false)} className="btn-gold btn-sm w-full">Faça parte da comunidade</Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
