import type { Metadata } from "next";
import Link from "next/link";
import { Container, SectionHeader } from "@/components/ui/misc";
import { ProtegidasIcon } from "@/components/protegidas/ProtegidasIcon";
import { INSURERS, MODALITIES } from "@/lib/protegidas";
import { DEFAULT_CORRETORA_NOME, getCorretora } from "@/lib/corretora";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "ELAS PROTEGIDAS | Soluções em Seguros para Mulheres Optometristas" },
  description: "Solicite cotações de seguros de vida, empresarial, residencial, equipamentos optométricos e veículos em todo o Brasil.",
  alternates: { canonical: "/elas-protegidas" },
};

const STEPS = [
  "Escolha o seguro que você precisa.",
  "Responda algumas perguntas simples.",
  "Confira o resumo e autorize o envio.",
  "Envie pelo WhatsApp para a corretora.",
  "A corretora consulta as seguradoras e retorna com as opções.",
];

export default async function ElasProtegidasPage() {
  const corretora = await getCorretora();
  const nome = corretora.nome || DEFAULT_CORRETORA_NOME;
  return (
    <>
      <section className="hero-bg text-cream-50">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3 text-gold-400">Seguros e proteção para sua vida, profissão e patrimônio</p>
            <h1 className="text-4xl font-semibold sm:text-5xl">ELAS PROTEGIDAS</h1>
            <p className="mt-4 text-base text-cream-200/90 sm:text-lg">
              Mulheres que cuidam da saúde visual também precisam cuidar da própria proteção. O ELAS PROTEGIDAS aproxima você de
              soluções em seguros para sua vida, sua família, seu negócio, seus equipamentos e seu patrimônio.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#modalidades" className="btn-gold">SOLICITAR MINHA COTAÇÃO</a>
            </div>
            <p className="mt-4 text-sm text-cream-200/80">Atendimento para optometristas de todos os estados do Brasil.</p>
          </div>
          <div className="hidden text-gold-400 md:block">
            <ProtegidasIcon name="escudo" className="h-44 w-44 lg:h-52 lg:w-52" />
          </div>
        </div>
      </section>

      <Container className="py-14">
        <section id="modalidades" aria-labelledby="titulo-modalidades" className="scroll-mt-24">
          <SectionHeader eyebrow="Escolha o seu seguro" title="Modalidades" description="Cada modalidade tem um formulário próprio, com perguntas específicas. Leva poucos minutos." />
          <h2 id="titulo-modalidades" className="sr-only">Modalidades de seguro</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MODALITIES.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/elas-protegidas/${m.slug}`}
                  className="card group flex h-full flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-gold-400">
                    <ProtegidasIcon name={m.icon} className="h-10 w-10" />
                  </span>
                  <span className="font-display text-2xl font-semibold leading-snug text-navy-900">{m.title}</span>
                  <span className="text-sm text-slate-600">{m.short}</span>
                  <span className="mt-auto text-sm font-semibold text-gold-700 group-hover:underline">Solicitar cotação →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Container>

      <section className="bg-cream-100 py-14">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeader eyebrow="Passo a passo" title="Como funciona" />
            <ol className="space-y-3">
              {STEPS.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-semibold text-gold-300">{i + 1}</span>
                  <span className="pt-1 text-slate-700">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <SectionHeader eyebrow="Seguradoras" title="Onde a corretora consulta" />
            <p className="text-slate-700">A corretora poderá consultar oportunidades de contratação com seguradoras como:</p>
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {INSURERS.map((i) => (
                <li key={i} className="rounded-xl border border-cream-200 bg-white px-4 py-3 text-center font-semibold text-navy-900">{i}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-slate-600">
              Nem todas as seguradoras oferecem todos os produtos em todas as regiões. A corretora verifica a disponibilidade, as condições,
              a aceitação e as coberturas para o seu perfil e a sua localização. Os valores só são conhecidos depois da análise:
              não há preço pronto nem aprovação automática.
            </p>
          </div>
        </Container>
      </section>

      <Container className="py-12">
        <div className="card space-y-3 p-6 text-sm text-slate-700">
          <h2 className="text-xl font-semibold text-navy-900">Transparência</h2>
          <p>
            A <strong>ELAS OPTOMETRISTAS</strong> é a plataforma de divulgação. A intermediação dos seguros é feita pela{" "}
            <strong>{nome}</strong>
            {corretora.susep ? <>, registro SUSEP nº {corretora.susep}</> : null}
            {corretora.cnpj ? <>, CNPJ {corretora.cnpj}</> : null}, que recebe as solicitações, consulta as seguradoras e apresenta as propostas.
          </p>
          <p>
            Seus dados são usados só para a cotação. Saiba mais no{" "}
            <Link href="/elas-protegidas/privacidade" className="font-semibold text-navy-800 underline">aviso de privacidade do ELAS PROTEGIDAS</Link>.
          </p>
        </div>
      </Container>
    </>
  );
}
