// ELAS PROTEGIDAS: definição das modalidades e dos formulários de cotação.
// Usado no navegador (formulário em etapas) e no servidor (validação e mensagem do WhatsApp).
// Regras: sem CPF, sem documentos, sem dados de saúde e sem dados financeiros pessoais.

export type QType = "text" | "number" | "money" | "select" | "multi" | "date" | "year" | "yesno" | "textarea" | "equipments";

export type Question = {
  name: string;
  label: string;
  type: QType;
  required?: boolean;
  options?: string[];
  hint?: string;
  max?: number;
  /** só aparece quando outra pergunta tem este valor */
  showIf?: { name: string; value: string };
};

export type Modality = {
  slug: "vida" | "otica" | "gabinete" | "residencial" | "equipamentos" | "auto";
  title: string;
  short: string;
  description: string;
  icon: string;
  questions: Question[];
};

const COVERAGE_BUSINESS = [
  "Incêndio, raio e explosão",
  "Roubo e furto qualificado",
  "Danos elétricos",
  "Vendaval, granizo e fumaça",
  "Quebra de vidros e vitrines",
  "Responsabilidade civil (danos a terceiros)",
  "Perda ou interrupção de faturamento",
  "Equipamentos eletrônicos",
];

const PROTECTIONS = ["Alarme monitorado", "Câmeras", "Grades", "Cofre", "Vigilância ou portaria", "Nenhuma"];

export const EQUIPMENT_TYPES = [
  "Refrator / foróptero",
  "Autorrefrator / ceratômetro",
  "Lâmpada de fenda",
  "Retinógrafo",
  "Tonômetro",
  "Lensômetro",
  "Projetor de optotipos / tabela digital",
  "Topógrafo de córnea",
  "Montadora / surfaçagem de lentes",
  "Computador ou tablet de atendimento",
  "Outro",
];

export const MODALITIES: Modality[] = [
  {
    slug: "vida",
    title: "Seguro de vida",
    short: "Proteção para você e para quem depende de você.",
    description: "Para garantir tranquilidade à sua família e apoio em caso de imprevistos que afetem sua capacidade de trabalhar.",
    icon: "vida",
    questions: [
      { name: "nascimento", label: "Data de nascimento", type: "date", required: true, hint: "A idade influencia a cotação." },
      { name: "atuacao", label: "Como você atua hoje?", type: "select", required: true, options: ["Empregada (CLT)", "Autônoma", "Empresária / sócia", "Servidora pública", "Outra"] },
      { name: "capital", label: "Valor de proteção desejado (capital segurado)", type: "select", required: true, options: ["Até R$ 100 mil", "De R$ 100 mil a R$ 300 mil", "De R$ 300 mil a R$ 500 mil", "De R$ 500 mil a R$ 1 milhão", "Acima de R$ 1 milhão", "Quero orientação"] },
      { name: "coberturas", label: "Coberturas de interesse", type: "multi", options: ["Morte", "Invalidez por acidente", "Invalidez por doença", "Diagnóstico de doenças graves", "Diária por incapacidade temporária", "Assistência funeral", "Quero orientação"] },
      { name: "familia", label: "Deseja incluir familiares?", type: "select", options: ["Não", "Cônjuge", "Filhos", "Cônjuge e filhos"] },
      { name: "seguro_atual", label: "Já possui seguro de vida?", type: "yesno" },
      { name: "observacoes", label: "Algo mais que a corretora deva saber?", type: "textarea", max: 600, hint: "Não escreva informações de saúde aqui. Se forem necessárias, a corretora pedirá por um canal seguro." },
    ],
  },
  {
    slug: "otica",
    title: "Seguro empresarial para óticas",
    short: "Loja, estoque, vitrines e equipamentos protegidos.",
    description: "Proteção para o ponto de venda, o estoque de armações e lentes, as vitrines e os equipamentos da ótica.",
    icon: "otica",
    questions: [
      { name: "empresa", label: "Nome da ótica", type: "text", required: true, max: 150 },
      { name: "cnpj", label: "CNPJ da empresa (opcional)", type: "text", max: 20, hint: "É o número da empresa, não o seu CPF." },
      { name: "local", label: "Onde fica a ótica?", type: "select", required: true, options: ["Loja de rua", "Shopping ou galeria", "Sala comercial", "Quiosque"] },
      { name: "imovel", label: "O imóvel é", type: "select", required: true, options: ["Próprio", "Alugado"] },
      { name: "area", label: "Área aproximada (m²)", type: "number", hint: "Área (m²) = Comprimento × Largura. Ex.: 5 m × 4 m = 20 m²." },
      { name: "funcionamento", label: "Tempo de funcionamento", type: "select", options: ["Menos de 1 ano", "1 a 3 anos", "3 a 10 anos", "Mais de 10 anos"] },
      { name: "valor_estoque", label: "Valor aproximado do estoque", type: "money", hint: "Armações, lentes e produtos." },
      { name: "valor_equipamentos", label: "Valor aproximado de equipamentos e móveis", type: "money" },
      { name: "protecoes", label: "Proteções existentes", type: "multi", options: PROTECTIONS },
      { name: "coberturas", label: "Coberturas de interesse", type: "multi", options: COVERAGE_BUSINESS },
      { name: "seguro_atual", label: "Já possui seguro empresarial?", type: "yesno" },
      { name: "observacoes", label: "Observações", type: "textarea", max: 600 },
    ],
  },
  {
    slug: "gabinete",
    title: "Seguro empresarial para gabinetes optométricos",
    short: "Consultório, aparelhos e atendimento com segurança.",
    description: "Para o seu gabinete ou consultório optométrico: imóvel, equipamentos de exame e responsabilidade civil.",
    icon: "gabinete",
    questions: [
      { name: "empresa", label: "Nome do gabinete ou consultório", type: "text", required: true, max: 150 },
      { name: "cnpj", label: "CNPJ (se houver)", type: "text", max: 20 },
      { name: "formato", label: "Formato de atendimento", type: "select", required: true, options: ["Gabinete fixo", "Dentro de uma ótica", "Atendimento itinerante", "Fixo e itinerante"] },
      { name: "imovel", label: "O imóvel é", type: "select", options: ["Próprio", "Alugado", "Cedido pela ótica"] },
      { name: "area", label: "Área aproximada (m²)", type: "number", hint: "Área (m²) = Comprimento × Largura. Ex.: 5 m × 4 m = 20 m²." },
      { name: "valor_equipamentos", label: "Valor aproximado dos equipamentos", type: "money" },
      { name: "protecoes", label: "Proteções existentes", type: "multi", options: PROTECTIONS },
      { name: "coberturas", label: "Coberturas de interesse", type: "multi", options: [...COVERAGE_BUSINESS, "Responsabilidade civil profissional"] },
      { name: "seguro_atual", label: "Já possui seguro do gabinete?", type: "yesno" },
      { name: "observacoes", label: "Observações", type: "textarea", max: 600 },
    ],
  },
  {
    slug: "residencial",
    title: "Seguro residencial",
    short: "Sua casa e seus bens protegidos, com assistência 24h.",
    description: "Proteção para o imóvel onde você mora e para o que tem dentro dele, com serviços de assistência.",
    icon: "residencial",
    questions: [
      { name: "tipo", label: "Tipo de moradia", type: "select", required: true, options: ["Casa", "Casa em condomínio", "Apartamento"] },
      { name: "imovel", label: "O imóvel é", type: "select", required: true, options: ["Próprio", "Alugado"] },
      { name: "uso", label: "Uso", type: "select", required: true, options: ["Moradia habitual", "Veraneio / temporada"] },
      { name: "valor_imovel", label: "Valor aproximado do imóvel", type: "money" },
      { name: "valor_conteudo", label: "Valor aproximado dos bens dentro de casa", type: "money" },
      { name: "protecoes", label: "Proteções existentes", type: "multi", options: PROTECTIONS },
      { name: "coberturas", label: "Coberturas de interesse", type: "multi", options: ["Incêndio, raio e explosão", "Roubo e furto qualificado", "Danos elétricos", "Vendaval e granizo", "Responsabilidade civil familiar", "Perda de aluguel", "Assistência 24h (chaveiro, encanador, eletricista)"] },
      { name: "seguro_atual", label: "Já possui seguro residencial?", type: "yesno" },
      { name: "observacoes", label: "Observações", type: "textarea", max: 600 },
    ],
  },
  {
    slug: "equipamentos",
    title: "Seguro para equipamentos optométricos",
    short: "Seus aparelhos protegidos no consultório e em trânsito.",
    description: "Para refratores, lâmpadas de fenda, autorrefratores e outros equipamentos, inclusive no atendimento itinerante.",
    icon: "equipamentos",
    questions: [
      { name: "equipamentos", label: "Equipamentos", type: "equipments", required: true, hint: "Adicione um item para cada equipamento." },
      { name: "uso", label: "Como os equipamentos são usados?", type: "select", required: true, options: ["Ficam sempre no mesmo local", "São transportados para atendimentos", "Os dois"] },
      { name: "local", label: "Onde ficam guardados?", type: "select", options: ["Gabinete ou consultório", "Ótica", "Residência", "Veículo"] },
      { name: "coberturas", label: "Coberturas de interesse", type: "multi", options: ["Roubo e furto qualificado", "Danos elétricos", "Quebra acidental", "Danos durante o transporte", "Incêndio"] },
      { name: "seguro_atual", label: "Os equipamentos já têm seguro?", type: "yesno" },
      { name: "observacoes", label: "Observações", type: "textarea", max: 600 },
    ],
  },
  {
    slug: "auto",
    title: "Seguro automotivo: carros e motocicletas",
    short: "Seu carro ou sua moto protegidos no dia a dia.",
    description: "Para o veículo que você usa na vida pessoal e no trabalho, inclusive em atendimentos itinerantes.",
    icon: "auto",
    questions: [
      { name: "veiculo", label: "Tipo de veículo", type: "select", required: true, options: ["Carro", "Motocicleta"] },
      { name: "marca_modelo", label: "Marca e modelo", type: "text", required: true, max: 120, hint: "Ex.: Fiat Argo 1.0, Honda CG 160" },
      { name: "ano", label: "Ano do modelo", type: "year", required: true },
      { name: "zero_km", label: "É zero km?", type: "yesno" },
      { name: "uso", label: "Uso do veículo", type: "select", required: true, options: ["Particular", "Particular e trabalho", "Trabalho / atendimentos itinerantes", "Aplicativo de transporte"] },
      { name: "condutora", label: "Quem dirige mais o veículo?", type: "select", required: true, options: ["Eu", "Outra pessoa"] },
      { name: "nascimento_condutor", label: "Data de nascimento de quem dirige mais", type: "date", required: true },
      { name: "jovem", label: "Mora com alguém de 18 a 25 anos que dirige o veículo?", type: "yesno" },
      { name: "garagem", label: "Onde o veículo fica à noite?", type: "select", required: true, options: ["Garagem fechada", "Estacionamento pago", "Na rua"] },
      { name: "cep_pernoite", label: "CEP onde o veículo dorme (se for diferente do seu endereço)", type: "text", max: 9 },
      { name: "seguro_atual", label: "Já tem seguro neste veículo?", type: "yesno" },
      { name: "bonus", label: "Classe de bônus atual (se souber)", type: "select", options: ["Não sei", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], showIf: { name: "seguro_atual", value: "Sim" } },
      { name: "vencimento", label: "Vencimento do seguro atual", type: "date", showIf: { name: "seguro_atual", value: "Sim" } },
      { name: "observacoes", label: "Observações", type: "textarea", max: 600 },
    ],
  },
];

export const modalityBySlug = (slug: string) => MODALITIES.find((m) => m.slug === slug);

export const INSURERS = ["Allianz", "Porto Seguro", "Tokio Marine", "SulAmérica"];

export const INSURANCE_STATUS: Record<string, string> = {
  pendente: "Pendente",
  em_atendimento: "Em atendimento",
  cotacao_enviada: "Cotação enviada",
  proposta_aceita: "Proposta aceita",
  encerrada: "Encerrada",
};

export const STATUS_TONE: Record<string, string> = {
  pendente: "bg-amber-50 text-amber-800",
  em_atendimento: "bg-navy-100 text-navy-800",
  cotacao_enviada: "bg-sky-50 text-sky-800",
  proposta_aceita: "bg-emerald-50 text-emerald-700",
  encerrada: "bg-slate-100 text-slate-600",
};

export const CONTACT_TIMES = ["Manhã", "Tarde", "Noite", "Qualquer horário"];

export const ORIGIN_LINE = "Solicitação recebida através da plataforma nacional ELAS OPTOMETRISTAS – ELAS PROTEGIDAS.";

export type Equipment = { tipo: string; marca: string; modelo: string; ano: string; valor: string; nota: string };
export type Answers = Record<string, string | string[] | Equipment[]>;

export function isShown(q: Question, answers: Answers) {
  if (!q.showIf) return true;
  return answers[q.showIf.name] === q.showIf.value;
}

/** Valida as respostas de uma modalidade. Devolve as respostas limpas ou os erros por campo. */
export function validateAnswers(m: Modality, raw: Answers): { ok: true; answers: Answers } | { ok: false; fields: Record<string, string> } {
  const fields: Record<string, string> = {};
  const out: Answers = {};
  const year = new Date().getFullYear();
  for (const q of m.questions) {
    if (!isShown(q, raw)) continue;
    const v = raw[q.name];
    if (q.type === "multi") {
      const arr = Array.isArray(v) ? (v as string[]).filter((x) => typeof x === "string" && q.options?.includes(x)) : [];
      if (q.required && !arr.length) fields[q.name] = "Escolha pelo menos uma opção";
      if (arr.length) out[q.name] = arr;
      continue;
    }
    if (q.type === "equipments") {
      const list = (Array.isArray(v) ? (v as Equipment[]) : []).slice(0, 30).map((e) => ({
        tipo: String(e?.tipo ?? "").slice(0, 80),
        marca: String(e?.marca ?? "").trim().slice(0, 80),
        modelo: String(e?.modelo ?? "").trim().slice(0, 80),
        ano: String(e?.ano ?? "").trim().slice(0, 4),
        valor: String(e?.valor ?? "").trim().slice(0, 20),
        nota: String(e?.nota ?? "").slice(0, 3),
      }));
      const valid = list.filter((e) => EQUIPMENT_TYPES.includes(e.tipo));
      if (q.required && !valid.length) fields[q.name] = "Adicione pelo menos um equipamento";
      else if (valid.some((e) => e.ano && !/^(19|20)\d{2}$/.test(e.ano))) fields[q.name] = "Confira o ano dos equipamentos";
      if (valid.length) out[q.name] = valid;
      continue;
    }
    const s = typeof v === "string" ? v.trim() : "";
    if (!s) {
      if (q.required) fields[q.name] = "Campo obrigatório";
      continue;
    }
    if (s.length > (q.max ?? 200)) fields[q.name] = `Máximo de ${q.max ?? 200} caracteres`;
    else if ((q.type === "select" || q.type === "yesno") && !(q.type === "yesno" ? ["Sim", "Não"] : q.options ?? []).includes(s)) fields[q.name] = "Opção inválida";
    else if (q.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(s)) fields[q.name] = "Data inválida";
    else if (q.type === "year" && (!/^\d{4}$/.test(s) || +s < 1950 || +s > year + 1)) fields[q.name] = "Ano inválido";
    else if ((q.type === "number" || q.type === "money") && !/^[\d.,\s]+$/.test(s.replace(/^R\$\s*/, ""))) fields[q.name] = "Use apenas números";
    else out[q.name] = s;
  }
  return Object.keys(fields).length ? { ok: false, fields } : { ok: true, answers: out };
}

export function formatAnswer(q: Question, v: Answers[string] | undefined): string {
  if (v === undefined || v === "" || (Array.isArray(v) && !v.length)) return "";
  if (q.type === "equipments") {
    return (v as Equipment[])
      .map((e, i) => `${i + 1}) ${[e.tipo, e.marca, e.modelo, e.ano && `ano ${e.ano}`, e.valor && `valor aprox. R$ ${e.valor}`, e.nota && `nota fiscal: ${e.nota}`].filter(Boolean).join(", ")}`)
      .join("\n");
  }
  if (Array.isArray(v)) return (v as string[]).join(", ");
  if (q.type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(String(v))) return String(v).split("-").reverse().join("/");
  if (q.type === "money") return `R$ ${v}`;
  if (q.type === "number" && q.name === "area") return `${v} m²`;
  return String(v);
}

export type Contact = {
  full_name: string;
  phone: string;
  email?: string | null;
  cep: string;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  district?: string | null;
  city: string;
  state: string;
  contact_time?: string | null;
};

/** Mensagem organizada para o WhatsApp da corretora (sem dados de saúde ou documentos). */
export function buildWhatsappMessage(m: Modality, answers: Answers, c: Contact, protocol: string) {
  const lines: string[] = [];
  lines.push(`*ELAS PROTEGIDAS – ${m.title.toUpperCase()}*`);
  lines.push(`Protocolo: ${protocol}`);
  lines.push("");
  lines.push("*Dados para contato*");
  lines.push(`Nome: ${c.full_name}`);
  lines.push(`WhatsApp: ${c.phone}`);
  if (c.email) lines.push(`E-mail: ${c.email}`);
  const addr = [c.street, c.number, c.complement, c.district].filter(Boolean).join(", ");
  if (addr) lines.push(`Endereço: ${addr}`);
  lines.push(`Cidade/UF: ${c.city}/${c.state}`);
  lines.push(`CEP: ${c.cep.replace(/^(\d{5})(\d{3})$/, "$1-$2")}`);
  if (c.contact_time) lines.push(`Melhor horário: ${c.contact_time}`);
  lines.push("");
  lines.push("*Informações para a cotação*");
  for (const q of m.questions) {
    const v = formatAnswer(q, answers[q.name]);
    if (!v) continue;
    lines.push(q.type === "equipments" ? `${q.label}:\n${v}` : `${q.label}: ${v}`);
  }
  lines.push("");
  lines.push(ORIGIN_LINE);
  return lines.join("\n");
}

export function onlyDigits(v: string) {
  return v.replace(/\D/g, "");
}
