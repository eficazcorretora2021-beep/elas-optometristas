import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Termos de Uso", alternates: { canonical: "/termos" } };

export default function TermosPage() {
  return (
    <>
      <PageHero eyebrow="Transparência" title="Termos de Uso" />
      <Container className="max-w-3xl space-y-6 py-12 leading-relaxed text-slate-800 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-navy-900">
        <p className="text-sm text-slate-500">Versão 1.0 — vigente a partir de dezembro de 2026.</p>
        <h2>1. Sobre a plataforma</h2>
        <p>A ELAS OPTOMETRISTAS é uma rede independente. Os conteúdos públicos podem ser consultados livremente, sem cadastro. Não representamos conselhos, sindicatos ou órgãos oficiais.</p>
        <h2>2. Oportunidades</h2>
        <p>O mural é colaborativo. A rede não intermedeia contratações, não garante a veracidade de ofertas de terceiros e recomenda confirmar todas as condições diretamente com o contratante. Vagas podem ser removidas a qualquer tempo.</p>
        <h2>3. Conteúdos enviados</h2>
        <p>Ao enviar vagas, histórias, relatos ou mensagens, você declara que as informações são verdadeiras e que tem o direito de compartilhá-las. Todo envio passa por moderação e pode ser recusado.</p>
        <h2>4. Relatos e denúncias</h2>
        <p>Relatos são tratados com sigilo. Nada é publicado sem análise e documentação. É proibido usar a plataforma para difamar, ofender ou expor pessoas.</p>
        <h2>5. Comunidade de WhatsApp</h2>
        <p>O ingresso depende de análise e ocorre somente por convite individual, com aceitação da própria pessoa. A permanência está sujeita às regras de convivência do grupo.</p>
        <h2>6. Conteúdo patrocinado</h2>
        <p>Conteúdos com apoio comercial são identificados como “Conteúdo patrocinado”.</p>
        <h2>7. Propriedade intelectual</h2>
        <p>A marca, o logotipo e as ilustrações da ELAS OPTOMETRISTAS pertencem à rede. Notícias citam suas fontes e direcionam para os conteúdos originais.</p>
        <h2>8. Limitação de responsabilidade</h2>
        <p>As informações têm caráter informativo e não substituem orientação jurídica ou técnica profissional.</p>
      </Container>
    </>
  );
}
