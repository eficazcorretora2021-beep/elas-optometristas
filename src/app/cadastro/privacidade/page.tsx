import type { Metadata } from "next";
import { PrivacyContent, LEGAL_CLASS } from "@/components/legal/PrivacyContent";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Política de Privacidade" };

export default async function CadastroPrivacidade() {
  const s = await getSettings();
  return (
    <article className={LEGAL_CLASS}>
      <h1 className="text-3xl font-semibold text-navy-900">Política de Privacidade</h1>
      <PrivacyContent email={s.institucional.email_privacidade || s.institucional.email_contato} standalone />
    </article>
  );
}
