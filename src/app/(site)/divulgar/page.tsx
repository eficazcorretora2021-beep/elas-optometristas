import type { Metadata } from "next";
import QRCode from "qrcode";
import { Container, PageHero } from "@/components/ui/misc";
import { SITE_URL } from "@/lib/env";

export const metadata: Metadata = { title: "Divulgue a rede", robots: { index: false } };

export default async function DivulgarPage() {
  const targets = [
    { label: "Página inicial", url: SITE_URL + "/" },
    { label: "Faça parte da comunidade", url: SITE_URL + "/comunidade" },
    { label: "Mural de oportunidades", url: SITE_URL + "/oportunidades" },
  ];
  const codes = await Promise.all(
    targets.map(async (t) => ({ ...t, svg: await QRCode.toString(t.url, { type: "svg", margin: 1, color: { dark: "#0A1A33", light: "#FFFFFF" }, errorCorrectionLevel: "M" }) })),
  );
  return (
    <>
      <PageHero eyebrow="Divulgação" title="QR Codes para divulgar a rede" description="Use em cartazes, apresentações, cartões e eventos. Para salvar, toque com o botão direito (ou pressione) sobre o código." />
      <Container className="grid gap-6 py-10 sm:grid-cols-3">
        {codes.map((c) => (
          <figure key={c.url} className="card p-5 text-center">
            <div className="mx-auto w-full max-w-[220px]" dangerouslySetInnerHTML={{ __html: c.svg }} />
            <figcaption className="mt-3">
              <p className="font-display text-xl text-navy-900">{c.label}</p>
              <p className="break-all text-xs text-slate-500">{c.url}</p>
              <a className="btn-outline btn-sm mt-3" download={`qrcode-${c.label.toLowerCase().replace(/\s+/g, "-")}.svg`} href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(c.svg)}`}>Baixar</a>
            </figcaption>
          </figure>
        ))}
      </Container>
    </>
  );
}
