import Link from "next/link";

export const LEGAL_CLASS =
  "max-w-3xl space-y-6 leading-relaxed text-slate-800 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-navy-900 [&_li]:ml-5 [&_li]:list-disc";

/**
 * Texto da Política de Privacidade. Usado no site (/privacidade) e no formulário avulso
 * (/cadastro/privacidade). No modo standalone não há links para outras páginas do site.
 */
export function PrivacyContent({ email, standalone = false }: { email?: string; standalone?: boolean }) {
  const rights = standalone ? (
    <>pelo e-mail da encarregada de dados ou falando com uma das administradoras da rede</>
  ) : (
    <>pela página <Link href="/meus-dados" className="text-gold-700 underline">Meus dados</Link></>
  );
  return (
    <>
      <p className="text-sm text-slate-500">Versão 1.0 — vigente a partir de dezembro de 2026.</p>
      <h2>1. Quem somos</h2>
      <p>A ELAS OPTOMETRISTAS é uma rede independente de mulheres optometristas, responsável (controladora) pelos dados tratados nesta plataforma.{email ? <> Contato da encarregada de dados: <a href={`mailto:${email}`} className="text-gold-700 underline">{email}</a>.</> : <> Solicitações sobre dados podem ser feitas {rights}.</>}</p>
      <h2>2. Quais dados coletamos</h2>
      <ul>
        <li><strong>Cadastro da comunidade:</strong> nome, cidade, estado, região, telefone com WhatsApp, formação e, opcionalmente, instituição de ensino, Instagram, fotografia e apresentação pessoal.</li>
        <li><strong>Oportunidades:</strong> dados da vaga e, de forma privada, nome e contato de quem enviou.</li>
        <li><strong>Histórias:</strong> os dados que você escolher informar no depoimento.</li>
        <li><strong>Relatos, contato e solicitações LGPD:</strong> as informações enviadas nos formulários.</li>
        <li><strong>Segurança:</strong> um código irreversível (hash) do endereço IP, usado apenas para impedir spam, apagado em até 2 dias.</li>
        <li><strong>Contagem de visitas:</strong> quando ativada, usamos o Cloudflare Web Analytics, que conta acessos às páginas de forma agregada, sem cookies e sem identificar quem visita.</li>
        <li><strong>Áudio de histórias (opcional):</strong> se você contar sua história por áudio, ele é enviado ao serviço de inteligência artificial da Cloudflare (Workers AI) apenas para ser transformado em texto e revisado. O áudio não é guardado; só o texto que você conferir e enviar.</li>
      </ul>
      <h2>3. Para que usamos</h2>
      <ul>
        <li>Analisar solicitações de ingresso e enviar convites individuais para a comunidade.</li>
        <li>Publicar oportunidades, cursos, fornecedores e histórias autorizadas.</li>
        <li>Responder mensagens e solicitações.</li>
        <li>Proteger a plataforma contra abusos e manter registro das ações administrativas.</li>
      </ul>
      <h2>4. Bases legais</h2>
      <p>Consentimento (art. 7º, I), inclusive consentimentos específicos e independentes para uso de imagem e exibição no mapa; legítimo interesse para segurança e prevenção de fraudes (art. 7º, IX); e cumprimento de obrigação legal quando aplicável.</p>
      <h2>5. O que é público e o que não é</h2>
      <p>Seu cadastro na comunidade <strong>nunca</strong> é exibido publicamente. O mapa mostra apenas contagens por cidade e estado de quem autorizou. Fotografias só aparecem com autorização específica. Telefones de vagas e depoimentos só aparecem quando expressamente autorizados.</p>
      <h2>6. Compartilhamento</h2>
      <p>Não vendemos dados. Os dados ficam armazenados em provedores de infraestrutura contratados para hospedar a plataforma (banco de dados e hospedagem), que podem processá-los fora do Brasil com salvaguardas contratuais. Acesso interno é restrito por função (administradora geral, moderadora, responsáveis por oportunidades e notícias).</p>
      <h2>7. Por quanto tempo guardamos</h2>
      <p>Enquanto houver relação com a rede ou até a revogação do consentimento. Solicitações recusadas podem ser excluídas após 12 meses. Registros de segurança podem ser mantidos pelo prazo necessário à apuração de incidentes.</p>
      <h2>8. Seus direitos</h2>
      <p>Você pode pedir confirmação e acesso, correção, anonimização, portabilidade, exclusão, informação sobre compartilhamento e revogação do consentimento a qualquer momento, {rights}. Também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
      <h2>9. Segurança</h2>
      <p>Conexão criptografada (HTTPS), controle de acesso por função com regras no próprio banco de dados, armazenamento privado de fotos, validação de arquivos enviados, proteção contra spam, autenticação com recuperação de senha e verificação em duas etapas para a equipe, e registro de atividades administrativas.</p>
      <h2>10. Incidentes</h2>
      <p>Em caso de incidente de segurança que possa gerar risco ou dano relevante, comunicaremos as titulares afetadas e a ANPD, conforme a regulamentação vigente.</p>
      <h2>11. Alterações</h2>
      <p>Esta política pode ser atualizada. A versão vigente estará sempre nesta página.</p>
    </>
  );
}
