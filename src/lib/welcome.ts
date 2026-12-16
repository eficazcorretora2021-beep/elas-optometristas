// Mensagem de boas-vindas enviada a cada integrante aprovada.
// Pode ser trocada no painel: Configurações → Mensagem de boas-vindas.
export const DEFAULT_WELCOME =
  "Seja muito bem-vinda! Este é um espaço de união e colaboração entre mulheres optometristas de todo o Brasil, para compartilharmos conhecimentos, experiências, dúvidas e aprendizados sobre nossa profissão e nossos atendimentos.\n\n" +
  "Nosso propósito é crescer juntas e fortalecer a Optometria. Por isso, não são permitidos debates sobre política, religião ou assuntos que possam gerar discórdia, conflitos ou desconforto no grupo. O foco é o respeito, a troca de conhecimentos e a ajuda mútua!";

export const welcomeMessage = (s: { boas_vindas?: Record<string, string> }) => s.boas_vindas?.mensagem?.trim() || DEFAULT_WELCOME;
