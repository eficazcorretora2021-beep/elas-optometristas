import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui/misc";
import { getSettings } from "@/lib/data";
import { SLOGAN } from "@/lib/constants";

export const metadata: Metadata = { title: "Quem somos", description: "Conheça a ELAS OPTOMETRISTAS, rede nacional de mulheres optometristas.", alternates: { canonical: "/sobre" } };

export default async function SobrePage() {
  const s = await getSettings();
  const i = s.institucional;
  return (
    <>
      <PageHero eyebrow="Quem somos" title="ELAS OPTOMETRISTAS" description={SLOGAN} image="/imagens/temas/comunidade.svg" />
      <Container className="max-w-3xl space-y-8 py-12 text-lg leading-relaxed text-slate-800">
        <p>{i.apresentacao || "A ELAS OPTOMETRISTAS é uma rede nacional e independente que une mulheres da Optometria de todo o Brasil."}</p>
        <div className="card p-6">
          <p className="eyebrow mb-2">Missão</p>
          <p>{i.missao || "Fortalecer a presença feminina na Optometria brasileira por meio da informação confiável, da troca de oportunidades e da união entre profissionais."}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["União", "Somos mais fortes quando compartilhamos caminhos, oportunidades e conhecimento."],
            ["Profissionalismo", "Informação com fonte, debate respeitoso e compromisso ético."],
            ["Valorização feminina", "Visibilidade para as mulheres que constroem a Optometria no país."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-navy-900 p-5 text-cream-50">
              <p className="font-display text-2xl text-gold-300">{t}</p>
              <p className="mt-2 text-sm text-cream-200/90">{d}</p>
            </div>
          ))}
        </div>
        <p className="text-base text-slate-600">
          A ELAS OPTOMETRISTAS é uma iniciativa independente. Não representa conselhos profissionais, sindicatos, instituições de ensino ou órgãos públicos, e não substitui orientação jurídica.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/comunidade" className="btn-gold">Faça parte</Link>
          <Link href="/contato" className="btn-outline">Fale conosco</Link>
        </div>
      </Container>
    </>
  );
}
