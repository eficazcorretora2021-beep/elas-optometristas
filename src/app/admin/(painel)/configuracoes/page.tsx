import { requireStaff } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { FEATURES } from "@/lib/constants";
import { FeaturesForm, LaunchForm, PreviewLinkForm, ProtegidasPublishForm, SettingsForm } from "@/components/admin/forms";
import { ThemeForm } from "@/components/admin/ThemeForm";
import { normalizeTheme } from "@/lib/theme";
import { welcomeMessage } from "@/lib/welcome";

export default async function Configuracoes() {
  await requireStaff("admin_geral");
  const s = await getSettings();
  return (
    <div className="max-w-5xl space-y-6">
      <h1 className="text-3xl font-semibold text-navy-900">Configurações</h1>
      <ThemeForm current={normalizeTheme(s.tema)} />
      <SettingsForm section="boas_vindas" title="Mensagem de boas-vindas" values={{ mensagem: welcomeMessage(s) }} fields={[
        { name: "mensagem", label: "Mensagem enviada a cada integrante aprovada", textarea: true, hint: "Vai automaticamente na aprovação: aparece para ela na consulta da solicitação e entra na mensagem do botão 'Enviar convite pelo WhatsApp'. Apague tudo e salve para voltar à mensagem original." },
      ]} />
      <SettingsForm section="institucional" title="Informações institucionais" values={s.institucional} fields={[
        { name: "nome", label: "Nome" }, { name: "slogan", label: "Slogan" }, { name: "subtitulo", label: "Subtítulo" },
        { name: "email_contato", label: "E-mail de contato" }, { name: "email_privacidade", label: "E-mail da encarregada de dados (LGPD)" },
        { name: "apresentacao", label: "Apresentação institucional", textarea: true }, { name: "missao", label: "Missão", textarea: true },
      ]} />
      <SettingsForm section="redes_sociais" title="Instagram e redes sociais" values={s.redes_sociais} fields={[
        { name: "instagram_usuario", label: "Usuário do Instagram", hint: "Ex.: elasoptometristas" }, { name: "instagram_url", label: "Link do Instagram", hint: "https://instagram.com/..." },
        { name: "whatsapp_publico", label: "WhatsApp público (opcional)" }, { name: "facebook_url", label: "Facebook" },
        { name: "linkedin_url", label: "LinkedIn" }, { name: "youtube_url", label: "YouTube" },
      ]} />
      <LaunchForm on={s.lancamento?.mostrar_site === "sim"} />
      {s.lancamento?.mostrar_site !== "sim" && <PreviewLinkForm active={Boolean(s.previa?.hash)} createdAt={s.previa?.criado_em} />}
      <ProtegidasPublishForm on={s.elas_protegidas?.publicado === "sim"} />
      <FeaturesForm features={FEATURES} values={s.recursos} />
      <SettingsForm section="seo" title="Google e contagem de visitas" values={s.seo} fields={[
        { name: "google_site_verification", label: "Código de verificação do Google Search Console", hint: "Apenas o valor do content da meta tag." },
        { name: "analytics_id", label: "Token do Cloudflare Web Analytics (contagem de visitas)", hint: "Cole aqui o token (ou o código inteiro) que a Cloudflare mostra em Web Analytics. Deixe em branco para desligar. As visitas aparecem no painel da Cloudflare, em Web Analytics." },
      ]} />
    </div>
  );
}
