import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-3xl font-semibold text-navy-900 sm:text-4xl">{title}</h2>
        {description && <p className="mt-3 text-slate-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHero({ eyebrow, title, description, image, children }: { eyebrow?: string; title: string; description?: string; image?: string; children?: ReactNode }) {
  return (
    <section className="hero-bg text-cream-50">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[1fr_auto]">
        <div className="max-w-2xl">
          {eyebrow && <p className="eyebrow mb-3 text-gold-400">{eyebrow}</p>}
          <h1 className="text-3xl font-semibold sm:text-5xl">{title}</h1>
          {description && <p className="mt-4 text-base text-cream-200/90 sm:text-lg">{description}</p>}
          {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
        </div>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="hidden h-44 w-44 rounded-3xl md:block lg:h-52 lg:w-52" />
        )}
      </div>
    </section>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <div className="h-10 w-10 rounded-full border border-gold-400 p-2">
        <div className="h-full w-full rounded-full bg-gold-300" />
      </div>
      <p className="font-display text-xl text-navy-900">{title}</p>
      {description && <p className="max-w-md text-sm text-slate-600">{description}</p>}
      {action}
    </div>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function NotConfigured() {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      O banco de dados ainda não foi conectado a este endereço. Os conteúdos aparecerão aqui assim que a conexão for configurada.
    </div>
  );
}

export function Badge({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "navy" | "green" | "red" | "gray" | "amber" }) {
  const tones = {
    gold: "bg-gold-100 text-gold-700",
    navy: "bg-navy-100 text-navy-800",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-700",
    gray: "bg-slate-100 text-slate-600",
    amber: "bg-amber-50 text-amber-800",
  };
  return <span className={`badge ${tones[tone]}`}>{children}</span>;
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-sm font-semibold text-gold-700 underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
