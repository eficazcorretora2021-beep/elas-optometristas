import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui/misc";
import { LEGAL_CLASS } from "@/components/legal/PrivacyContent";
import { DEFAULT_CORRETORA_NOME, getCorretora } from "@/lib/corretora";

export const revalidate = 300;
export const metadata: Metadata = {
  title: { absolute: "Aviso de privacidade | ELAS PROTEGIDAS" },
  description: "Como o ELAS PROTEGIDAS trata os dados enviados nas solicitações de cotação de seguros.",
};

export default async function ProtegidasPrivacidade() {
  const c = await getCorretora();
  const nome = c.nome || DEFAULT_CORRETORA_NOME;
  return (
    <>
      <PageHero eyebrow="ELAS PROTEGIDAS" title="Aviso de privacidade" description="Como tratamos os dados das solicitações de cotação de seguros (Lei 13.709/2018, LGPD)." />
      <Container className="max-w-3xl py-10">
        <div className={LEGAL_CLASS}>
          <h2>1. Quem trata os seus dados</h2>
          <p>
            A <strong>ELAS OPTOMETRISTAS</strong> é a plataforma onde o formulário está. A cotação e a intermediação dos seguros são feitas pela{" "}
            <strong>{nome}</strong>{c.susep ? `, registro SUSEP nº ${c.susep}` : ""}{c.cnpj ? `, CNPJ ${c.cnpj}` : ""}, que é a responsável (controladora)
            pelos dados das solicitações. Os dados da corretora ficam separados dos dados da comunidade: as administradoras da comunidade não têm acesso às suas solicitações.
          </p>

          <h2>2. Quais dados coletamos</h2>
          <ul>
            <li>Identificação e contato: nome, WhatsApp, e-mail (opcional), endereço, CEP, cidade e estado.</li>
            <li>Informações do seguro escolhido: por exemplo, dados do imóvel, da empresa, dos equipamentos ou do veículo, coberturas de interesse e data de nascimento quando a cotação exige.</li>
          </ul>
          <p>
            <strong>Não pedimos</strong> CPF, documentos, dados bancários nem informações de saúde neste formulário. Se uma seguradora exigir informações de saúde
            (por exemplo, para seguro de vida), a corretora vai pedi-las depois, por um canal próprio e protegido, e só com a sua autorização.
          </p>

          <h2>3. Para que usamos e com que base legal</h2>
          <ul>
            <li>Preparar e apresentar a cotação que você pediu: procedimentos preliminares a um contrato, a seu pedido (art. 7º, V, da LGPD).</li>
            <li>Compartilhar com as seguradoras consultadas o necessário para a cotação: com o seu consentimento (art. 7º, I).</li>
            <li>Registrar o atendimento e cumprir obrigações da atividade de corretagem: cumprimento de obrigação legal ou regulatória (art. 7º, II) e exercício regular de direitos (art. 7º, VI).</li>
          </ul>

          <h2>4. Com quem compartilhamos</h2>
          <p>
            Com a {nome} e, quando necessário para a cotação, com as seguradoras consultadas (por exemplo Allianz, Porto Seguro, Tokio Marine e SulAmérica).
            Ao tocar em &ldquo;Enviar pelo WhatsApp&rdquo;, a mensagem com o resumo é enviada por você pelo WhatsApp, que tem regras próprias de privacidade.
            Os dados ficam guardados no Supabase (banco de dados) e o site funciona na Cloudflare, com conexão criptografada (HTTPS).
          </p>

          <h2>5. Por quanto tempo guardamos</h2>
          <p>
            Solicitações encerradas são apagadas automaticamente depois de 12 meses. Solicitações sem proposta aceita são apagadas depois de 24 meses.
            Quando há contratação, a corretora guarda os dados pelo prazo exigido pela legislação de seguros.
          </p>

          <h2>6. Como protegemos</h2>
          <p>
            Conexão criptografada, acesso restrito às pessoas autorizadas pela corretora, autenticação no painel, registro das operações administrativas e
            separação entre os dados da corretora e os da comunidade.
          </p>

          <h2>7. Seus direitos</h2>
          <p>
            Você pode pedir confirmação, acesso, correção, exclusão dos dados e revogar o consentimento a qualquer momento
            {c.email ? <> pelo e-mail <a href={`mailto:${c.email}`}>{c.email}</a></> : null}
            {c.whatsapp_corretora ? <>{c.email ? " ou" : ""} pelo WhatsApp da corretora</> : null}
            {!c.email && !c.whatsapp_corretora ? <> pela página de <Link href="/contato">contato</Link></> : null}. Informe o protocolo da solicitação, se tiver.
            Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
          </p>
        </div>
      </Container>
    </>
  );
}
