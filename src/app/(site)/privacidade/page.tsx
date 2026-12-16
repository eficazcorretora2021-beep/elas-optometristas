import type { Metadata } from "next";
import { PrivacyContent } from "@/components/legal/PrivacyContent";
import { Container, PageHero } from "@/components/ui/misc";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Política de Privacidade", alternates: { canonical: "/privacidade" } };

export default async function PrivacidadePage() {
  const s = await getSettings();
  const email = s.institucional.email_privacidade || s.institucional.email_contato;
  return (
    <>
      <PageHero eyebrow="LGPD" title="Política de Privacidade" description="Como tratamos seus dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (Lei 13.709/2018)." />
      <Container className="max-w-3xl space-y-6 py-12 leading-relaxed text-slate-800 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-navy-900 [&_li]:ml-5 [&_li]:list-disc">
        <PrivacyContent email={email} />
      </Container>
    </>
  );
}
