import type { Metadata } from "next";
import { TermsContent } from "@/components/legal/TermsContent";
import { LEGAL_CLASS } from "@/components/legal/PrivacyContent";

export const metadata: Metadata = { title: "Termos de Uso" };

export default function CadastroTermos() {
  return (
    <article className={LEGAL_CLASS}>
      <h1 className="text-3xl font-semibold text-navy-900">Termos de Uso</h1>
      <TermsContent />
    </article>
  );
}
