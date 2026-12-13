import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/misc";
import { PrivacyForm } from "@/components/forms/PrivacyForm";

export const metadata: Metadata = { title: "Meus dados (LGPD)", alternates: { canonical: "/meus-dados" } };

export default function MeusDadosPage() {
  return (
    <>
      <PageHero eyebrow="LGPD" title="Meus dados" description="Solicite acesso, correção ou exclusão dos seus dados, ou revogue um consentimento. É gratuito." image="/imagens/temas/privacidade.svg" />
      <Container className="max-w-3xl py-10"><PrivacyForm /></Container>
    </>
  );
}
