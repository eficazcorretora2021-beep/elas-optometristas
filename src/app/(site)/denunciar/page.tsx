import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/misc";
import { ReportForm } from "@/components/forms/ReportForm";

export const metadata: Metadata = { title: "Vamos denunciar: envie um relato", alternates: { canonical: "/denunciar" } };

export default function DenunciarPage() {
  return (
    <>
      <PageHero eyebrow="Vamos denunciar" title="Envie um relato com responsabilidade" description="Relatos são privados e analisados pela moderação. Nenhuma acusação é publicada sem análise, documentação e verificação." image="/imagens/temas/denuncia.svg" />
      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <ReportForm />
        <aside className="card h-fit space-y-3 p-5 text-sm text-slate-700">
          <p className="eyebrow">Regras da moderação</p>
          <ul className="list-disc space-y-2 pl-4">
            <li>Relatos sem documentação não são publicados.</li>
            <li>Pessoas e empresas citadas não são expostas antes da verificação.</li>
            <li>A moderação pode pedir informações complementares.</li>
            <li>Conteúdos ofensivos ou difamatórios são descartados.</li>
            <li>Em situações de risco ou crime, procure também os órgãos competentes.</li>
          </ul>
        </aside>
      </Container>
    </>
  );
}
