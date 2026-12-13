import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/misc";
import { OpportunityForm } from "@/components/forms/OpportunityForm";

export const metadata: Metadata = { title: "Divulgar oportunidade", alternates: { canonical: "/oportunidades/nova" } };

export default function NovaOportunidade() {
  return (
    <>
      <PageHero eyebrow="Mural nacional" title="Divulgar uma oportunidade" description="Não é preciso ter cadastro. A equipe revisa cada envio antes de publicar. Campos com * são obrigatórios." />
      <Container className="max-w-3xl py-10"><OpportunityForm /></Container>
    </>
  );
}
