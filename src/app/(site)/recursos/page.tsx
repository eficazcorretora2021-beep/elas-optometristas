import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container, PageHero } from "@/components/ui/misc";
import { FEATURES } from "@/lib/constants";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Áreas da rede" };

const LINKS: Record<string, string> = { agenda_eventos: "/agenda", congressos: "/agenda", sugestoes: "/contato?tipo=sugestao", mapa: "/mapa", newsletter: "#newsletter" };

export default async function RecursosPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Crescendo juntas" title="Áreas da rede" description="Novas áreas são ativadas aos poucos, conforme a rede cresce." />
      <Container className="grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(FEATURES).map(([k, f]) => {
          const on = s.recursos[k] === true;
          const href = LINKS[k];
          return (
            <div key={k} className="card flex flex-col gap-2 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-semibold text-navy-900">{f.title}</h2>
                {on ? <Badge tone="green">Disponível</Badge> : <Badge tone="gray">Em breve</Badge>}
              </div>
              <p className="text-sm text-slate-600">{f.description}</p>
              {on && href && href !== "#newsletter" && <Link href={href} className="btn-outline btn-sm mt-auto w-fit">Acessar</Link>}
              {on && href === "#newsletter" && <p className="mt-auto text-xs text-slate-500">Inscreva-se no rodapé da página.</p>}
            </div>
          );
        })}
      </Container>
    </>
  );
}
