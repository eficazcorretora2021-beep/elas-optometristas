export const SITE_NAME = "ELAS OPTOMETRISTAS";
export const SLOGAN = "Uma visão. Muitas mulheres. Uma profissão mais forte.";
export const SUBTITLE = "Rede Nacional de Mulheres Optometristas";

export const REGIONS = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"] as const;
export type Region = (typeof REGIONS)[number];

export const STATES: { uf: string; name: string; region: Region }[] = [
  { uf: "AC", name: "Acre", region: "Norte" },
  { uf: "AL", name: "Alagoas", region: "Nordeste" },
  { uf: "AP", name: "Amapá", region: "Norte" },
  { uf: "AM", name: "Amazonas", region: "Norte" },
  { uf: "BA", name: "Bahia", region: "Nordeste" },
  { uf: "CE", name: "Ceará", region: "Nordeste" },
  { uf: "DF", name: "Distrito Federal", region: "Centro-Oeste" },
  { uf: "ES", name: "Espírito Santo", region: "Sudeste" },
  { uf: "GO", name: "Goiás", region: "Centro-Oeste" },
  { uf: "MA", name: "Maranhão", region: "Nordeste" },
  { uf: "MT", name: "Mato Grosso", region: "Centro-Oeste" },
  { uf: "MS", name: "Mato Grosso do Sul", region: "Centro-Oeste" },
  { uf: "MG", name: "Minas Gerais", region: "Sudeste" },
  { uf: "PA", name: "Pará", region: "Norte" },
  { uf: "PB", name: "Paraíba", region: "Nordeste" },
  { uf: "PR", name: "Paraná", region: "Sul" },
  { uf: "PE", name: "Pernambuco", region: "Nordeste" },
  { uf: "PI", name: "Piauí", region: "Nordeste" },
  { uf: "RJ", name: "Rio de Janeiro", region: "Sudeste" },
  { uf: "RN", name: "Rio Grande do Norte", region: "Nordeste" },
  { uf: "RS", name: "Rio Grande do Sul", region: "Sul" },
  { uf: "RO", name: "Rondônia", region: "Norte" },
  { uf: "RR", name: "Roraima", region: "Norte" },
  { uf: "SC", name: "Santa Catarina", region: "Sul" },
  { uf: "SP", name: "São Paulo", region: "Sudeste" },
  { uf: "SE", name: "Sergipe", region: "Nordeste" },
  { uf: "TO", name: "Tocantins", region: "Norte" },
];
export const UFS = STATES.map((s) => s.uf);
export const regionOf = (uf: string) => STATES.find((s) => s.uf === uf)?.region;

export const JOB_TYPES: Record<string, string> = {
  diaria: "Diária",
  vaga_fixa: "Vaga fixa",
  plantao: "Plantão",
  substituicao: "Substituição",
  acao_especifica: "Ação específica",
  atendimento_otica: "Atendimento em ótica",
  atendimento_empresarial: "Atendimento empresarial",
  campanha_saude_visual: "Campanha de saúde visual",
  parceria: "Parceria profissional",
};

export const SERVICE_TYPES: Record<string, string> = {
  otica: "Ótica",
  acao_especifica: "Ação específica",
  empresarial: "Atendimento empresarial",
  campanha: "Campanha de saúde visual",
  outro: "Outro",
};

export const ORIGINS: Record<string, string> = {
  contratante_direto: "Contratante direto",
  grupo_whatsapp: "Grupo de WhatsApp",
  grupo_profissional: "Grupo profissional",
  instagram: "Instagram",
  indicacao: "Indicação",
  outro: "Outro",
};

export const OPP_STATUS: Record<string, string> = {
  aguardando: "Aguardando aprovação",
  publicada: "Publicada",
  preenchida: "Preenchida",
  expirada: "Expirada",
  cancelada: "Cancelada",
};

export const EDUCATION: Record<string, string> = {
  tecnica: "Técnica em Optometria",
  tecnologa: "Tecnóloga em Optometria",
  bacharel: "Bacharel em Optometria",
  outra: "Outra formação relacionada",
};

export const REQUEST_STATUS: Record<string, string> = {
  aguardando: "Aguardando análise",
  aprovada: "Aprovada",
  recusada: "Recusada",
  info_solicitada: "Informações complementares solicitadas",
};

export const INVITE_STATUS: Record<string, string> = {
  nao_enviado: "Convite não enviado",
  enviado: "Convite enviado",
  aceito: "Convite aceito",
  nao_aceito: "Convite não aceito",
  expirado: "Convite expirado",
};

export const REFUSAL_MESSAGE =
  "Neste momento, não foi possível liberar seu ingresso na comunidade. Agradecemos seu interesse e esperamos recebê-la em outra oportunidade.";

export const COURSE_KINDS: Record<string, string> = {
  curso: "Curso",
  congresso: "Congresso",
  workshop: "Workshop",
  palestra: "Palestra",
  evento: "Evento",
};
export const MODALITIES: Record<string, string> = { online: "Online", presencial: "Presencial", hibrido: "Híbrido" };

export const SUPPLIER_CATEGORIES: Record<string, string> = {
  equipamentos: "Equipamentos optométricos",
  instrumentos: "Instrumentos",
  materiais: "Materiais profissionais",
  lentes: "Lentes",
  acessorios: "Acessórios",
  manutencao: "Manutenção",
  empresas: "Empresas do segmento",
};

export const HIGHLIGHT_AREAS: Record<string, { title: string; tagline: string }> = {
  analisar: { title: "Vamos analisar", tagline: "Leitura crítica dos temas que afetam a profissão" },
  denunciar: { title: "Vamos denunciar", tagline: "Relatos documentados, com moderação rigorosa" },
  conhecer: { title: "Vamos conhecer esse assunto", tagline: "Informação clara para decidir melhor" },
};

export const CONTENT_STATUS: Record<string, string> = { rascunho: "Rascunho", publicado: "Publicado", arquivado: "Arquivado" };
export const MODERATION_STATUS: Record<string, string> = { aguardando: "Aguardando", aprovado: "Aprovado", recusado: "Recusado" };

export const REPORT_STATUS: Record<string, string> = {
  recebido: "Recebido",
  em_analise: "Em análise",
  documentacao_solicitada: "Documentação solicitada",
  procedente: "Procedente",
  improcedente: "Improcedente",
  arquivado: "Arquivado",
};

export type RoleInfo = { label: string; description: string; summary: string; can: string[]; cannot: string[] };

export const ROLES: Record<string, RoleInfo> = {
  admin_geral: {
    label: "Administradora geral",
    description: "Acesso total, equipe, configurações, exportação e histórico.",
    summary: "Cuida de tudo no painel. É a única que pode dar acesso a outras pessoas e mudar as configurações do site.",
    can: [
      "Ver e fazer tudo o que a moderadora, a responsável por oportunidades e a responsável por notícias fazem",
      "Aprovar ou recusar cadastros, depoimentos e relatos",
      "Publicar notícias, vagas, cursos, fornecedores e agenda",
      "Convidar pessoas para o painel, trocar a função delas ou tirar o acesso",
      "Mudar configurações: cores, textos, redes sociais, mensagem de boas-vindas e lançamento do site",
      "Trocar as imagens fixas do site e cadastrar as administradoras do WhatsApp",
      "Exportar dados, atender pedidos LGPD e ver o histórico de ações",
    ],
    cannot: [
      "Tirar o próprio acesso (outra administradora geral precisa fazer isso)",
      "Ver as solicitações de seguro do ELAS PROTEGIDAS, a menos que a corretora a autorize",
    ],
  },
  moderadora: {
    label: "Moderadora",
    description: "Cadastros, depoimentos, relatos (denúncias) e mensagens.",
    summary: "Analisa o que as pessoas enviam pelo site antes de qualquer coisa ser aprovada ou publicada.",
    can: [
      "Ver os pedidos de cadastro (com foto e dados) e aprovar, recusar ou pedir mais informações",
      "Enviar o convite do grupo pelo WhatsApp e marcar se foi aceito",
      "Aprovar ou recusar depoimentos (Histórias que fortalecem)",
      "Analisar os relatos do VAMOS DENUNCIAR",
      "Publicar e editar notícias (por exemplo, um relato já verificado em VAMOS DENUNCIAR)",
      "Ler e responder mensagens e sugestões",
      "Enviar imagens para usar nos conteúdos",
    ],
    cannot: [
      "Publicar vagas, cursos, fornecedores ou agenda",
      "Mudar configurações do site, dar acesso a outras pessoas ou exportar dados",
    ],
  },
  oportunidades: {
    label: "Responsável por oportunidades",
    description: "Mural de vagas e oportunidades.",
    summary: "Cuida só do mural de vagas e oportunidades.",
    can: [
      "Ver as vagas enviadas pelo site e aprovar, recusar ou editar",
      "Cadastrar novas vagas e definir a data de validade",
      "Encerrar vagas vencidas ou já preenchidas",
      "Enviar imagens para usar nos conteúdos",
    ],
    cannot: [
      "Ver os cadastros das integrantes, depoimentos, relatos ou mensagens",
      "Publicar notícias, cursos, fornecedores ou agenda",
      "Mudar configurações do site ou dar acesso a outras pessoas",
    ],
  },
  corretora: {
    label: "Equipe da corretora (ELAS PROTEGIDAS)",
    description: "Só a área ELAS PROTEGIDAS, se a corretora autorizar.",
    summary: "Para quem trabalha na corretora e atende as cotações de seguro. Não vê nada da comunidade.",
    can: [
      "Entrar no painel e acessar só a área ELAS PROTEGIDAS",
      "Ver e atender as solicitações de cotação, depois que a corretora autorizar a pessoa em ELAS PROTEGIDAS → Equipe da corretora",
    ],
    cannot: [
      "Ver cadastros, depoimentos, relatos, mensagens ou qualquer dado da comunidade",
      "Publicar conteúdo, mudar configurações do site ou dar acesso a outras pessoas",
    ],
  },
  noticias: {
    label: "Responsável por notícias",
    description: "Notícias, destaques, cursos, fornecedores e agenda.",
    summary: "Cuida do conteúdo informativo do site.",
    can: [
      "Publicar e editar notícias e os 3 destaques (VAMOS ANALISAR, VAMOS DENUNCIAR e VAMOS CONHECER)",
      "Publicar cursos e capacitações",
      "Publicar fornecedores, inclusive os patrocinados",
      "Publicar eventos na agenda",
      "Enviar e apagar imagens usadas nos conteúdos",
    ],
    cannot: [
      "Ver os cadastros das integrantes, depoimentos, relatos ou mensagens",
      "Publicar ou aprovar vagas",
      "Mudar configurações do site ou dar acesso a outras pessoas",
    ],
  },
};

export const FEATURES: Record<string, { title: string; description: string }> = {
  banco_talentos: { title: "Banco de talentos", description: "Perfis profissionais autorizados para contratantes encontrarem optometristas." },
  agenda_eventos: { title: "Agenda de eventos", description: "Eventos, encontros e datas importantes da Optometria." },
  biblioteca: { title: "Biblioteca profissional", description: "Materiais técnicos, normas e referências selecionadas." },
  enquetes: { title: "Enquetes nacionais", description: "Pesquisas rápidas para ouvir a opinião das profissionais." },
  networking: { title: "Networking", description: "Conexões entre profissionais por região e área de atuação." },
  empreendedoras: { title: "Mulheres empreendedoras", description: "Espaço para quem empreende na Optometria." },
  sugestoes: { title: "Canal de sugestões", description: "Envie ideias para a rede crescer." },
  congressos: { title: "Congressos", description: "Divulgação de congressos e grandes eventos do setor." },
  patrocinadores: { title: "Patrocinadores", description: "Empresas que apoiam a rede." },
  newsletter: { title: "Newsletter", description: "Novidades da rede no seu e-mail." },
  mapa: { title: "Mapa nacional", description: "Onde estão as integrantes da rede." },
};
