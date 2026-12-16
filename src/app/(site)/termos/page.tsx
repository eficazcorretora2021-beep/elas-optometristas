import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/misc";
import { TermsContent } from "@/components/legal/TermsContent";

export const metadata: Metadata = { title: "Termos de Uso", alternates: { canonical: "/termos" } };

export default function TermosPage() {
  return (
    <>
      <PageHero eyebrow="Transparência" title="Termos de Uso" />
      <Container className="max-w-3xl space-y-6 py-12 leading-relaxed text-slate-800 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-navy-900">
        <TermsContent />
      </Container>
    </>
  );
}
