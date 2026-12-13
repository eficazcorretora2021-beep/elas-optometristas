import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/misc";
import { ContactForm } from "@/components/forms/ContactForm";
import { getSettings } from "@/lib/data";
import { instagramUrl } from "@/lib/format";

export const metadata: Metadata = { title: "Contato", alternates: { canonical: "/contato" } };

export default async function ContatoPage({ searchParams }: { searchParams: Promise<{ tipo?: string; assunto?: string }> }) {
  const { tipo, assunto } = await searchParams;
  const s = await getSettings();
  const ig = s.redes_sociais.instagram_url || instagramUrl(s.redes_sociais.instagram_usuario);
  return (
    <>
      <PageHero eyebrow="Fale conosco" title="Contato" description="Dúvidas, parcerias, inclusão de cursos e fornecedores, imprensa ou sugestões." image="/imagens/temas/contato.svg" />
      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_300px]">
        <ContactForm defaultKind={tipo === "sugestao" ? "sugestao" : "contato"} defaultSubject={assunto?.slice(0, 160)} />
        <aside className="card h-fit space-y-3 p-5 text-sm">
          <p className="eyebrow">Outros canais</p>
          {s.institucional.email_contato && <p>E-mail: <a className="font-semibold text-gold-700" href={`mailto:${s.institucional.email_contato}`}>{s.institucional.email_contato}</a></p>}
          {ig && <p>Instagram: <a className="font-semibold text-gold-700" href={ig} target="_blank" rel="noopener noreferrer">{s.redes_sociais.instagram_usuario || "perfil oficial"}</a></p>}
          <p className="text-slate-600">Para questões sobre dados pessoais, use a página <a href="/meus-dados" className="font-semibold text-gold-700">Meus dados</a>.</p>
        </aside>
      </Container>
    </>
  );
}
