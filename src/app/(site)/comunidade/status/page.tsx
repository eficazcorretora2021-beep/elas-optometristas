import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/misc";
import { StatusForm } from "@/components/forms/StatusForm";

export const metadata: Metadata = { title: "Acompanhar solicitação", robots: { index: false } };

export default function StatusPage() {
  return (
    <>
      <PageHero eyebrow="Comunidade" title="Acompanhar minha solicitação" description="Informe o protocolo e o código de acesso recebidos ao enviar o cadastro." />
      <Container className="max-w-3xl py-10"><StatusForm /></Container>
    </>
  );
}
