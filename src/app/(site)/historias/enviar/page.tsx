import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/misc";
import { TestimonialForm } from "@/components/forms/TestimonialForm";

export const metadata: Metadata = { title: "Compartilhar minha história" };

export default function EnviarHistoria() {
  return (
    <>
      <PageHero eyebrow="Elas fazem a diferença" title="Compartilhe sua história" description="Sua trajetória pode inspirar outras profissionais. A publicação só acontece com sua autorização e após aprovação." />
      <Container className="max-w-3xl py-10"><TestimonialForm /></Container>
    </>
  );
}
