import type { Metadata } from "next";
import Link from "next/link";
import { MembershipForm } from "@/components/forms/MembershipForm";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Formulário de cadastro",
  description: "Formulário de cadastro da rede ELAS OPTOMETRISTAS. Cada pedido é analisado por uma administradora.",
};

export default async function CadastroPage() {
  const showSite = (await getSettings()).lancamento?.mostrar_site === "sim";
  return (
    <>
      <div className="space-y-2">
        <p className="eyebrow">Formulário de cadastro</p>
        <h1 className="text-3xl font-semibold text-navy-900 sm:text-4xl">Faça parte da rede ELAS OPTOMETRISTAS</h1>
        <p className="text-slate-700">
          Preencha seus dados e envie. Uma administradora analisa cada pedido e, se aprovado, seu cadastro entra na rede e você recebe
          um convite individual. Seus dados não aparecem publicamente.
        </p>
      </div>
      <MembershipForm standalone />
      {showSite && (
        <p className="pb-6 text-center text-sm text-slate-500">
          Conheça também o nosso site: <Link href="/" className="font-semibold text-gold-700 underline">ELAS OPTOMETRISTAS</Link>
        </p>
      )}
    </>
  );
}
