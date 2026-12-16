import type { Metadata } from "next";
import { StatusForm } from "@/components/forms/StatusForm";

export const metadata: Metadata = { title: "Acompanhar solicitação" };

export default function CadastroStatus() {
  return (
    <>
      <div className="space-y-2">
        <p className="eyebrow">Formulário de cadastro</p>
        <h1 className="text-3xl font-semibold text-navy-900">Acompanhar minha solicitação</h1>
        <p className="text-slate-700">Informe o protocolo e o código de acesso recebidos ao enviar o cadastro.</p>
      </div>
      <StatusForm />
    </>
  );
}
