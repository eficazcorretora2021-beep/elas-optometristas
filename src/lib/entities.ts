import type { Role } from "@/lib/auth";
import { COURSE_KINDS, CONTENT_STATUS, HIGHLIGHT_AREAS, JOB_TYPES, MODALITIES, OPP_STATUS, ORIGINS, SERVICE_TYPES, SUPPLIER_CATEGORIES, UFS } from "@/lib/constants";

export type FieldType = "text" | "textarea" | "select" | "date" | "datetime" | "checkbox" | "url" | "image" | "images" | "phone" | "uf" | "slug";
export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  options?: Record<string, string>;
  required?: boolean;
  hint?: string;
  wide?: boolean;
  max?: number;
};
export type EntityDef = {
  table: string;
  label: string;
  singular: string;
  /** Rótulo do botão de criar, com o gênero certo ("Nova notícia", "Novo curso"). */
  newLabel: string;
  roles: Role[];
  titleField: string;
  listColumns: { name: string; label: string; options?: Record<string, string> }[];
  statusField?: string;
  statusOptions?: Record<string, string>;
  order: { column: string; ascending: boolean };
  fields: FieldDef[];
  publicPath?: (row: Record<string, unknown>) => string | null;
};

const UF_OPTS = Object.fromEntries(UFS.map((u) => [u, u]));
const AREA_OPTS = Object.fromEntries(Object.entries(HIGHLIGHT_AREAS).map(([k, v]) => [k, v.title]));

export const ENTITIES: Record<string, EntityDef> = {
  noticias: {
    table: "news",
    label: "Notícias e destaques",
    singular: "notícia",
    newLabel: "Nova notícia",
    roles: ["noticias", "moderadora"],
    titleField: "title",
    listColumns: [
      { name: "title", label: "Título" },
      { name: "area", label: "Destaque", options: AREA_OPTS },
      { name: "published_date", label: "Data" },
      { name: "status", label: "Status", options: CONTENT_STATUS },
    ],
    statusField: "status",
    statusOptions: CONTENT_STATUS,
    order: { column: "updated_at", ascending: false },
    publicPath: (r) => (r.status === "publicado" ? `/noticias/${r.slug}` : null),
    fields: [
      { name: "title", label: "Título", type: "text", required: true, wide: true, max: 200 },
      { name: "slug", label: "Endereço (URL)", type: "slug", hint: "Gerado a partir do título se ficar vazio.", wide: true },
      { name: "area", label: "Destaque na página inicial", type: "select", options: AREA_OPTS, hint: "Escolha uma das três áreas para aparecer no topo da página inicial. A mais recente de cada área é exibida." },
      { name: "category", label: "Categoria", type: "text", max: 60 },
      { name: "summary", label: "Texto explicativo (resumo)", type: "textarea", wide: true, max: 600 },
      { name: "body", label: "Texto completo", type: "textarea", wide: true, max: 20000 },
      { name: "image_url", label: "Imagem", type: "image" },
      { name: "image_alt", label: "Descrição da imagem (acessibilidade)", type: "text" },
      { name: "image_credit", label: "Crédito da imagem", type: "text" },
      { name: "published_date", label: "Data", type: "date" },
      { name: "source_name", label: "Fonte (nome)", type: "text", hint: "Ex.: Senado Federal" },
      { name: "source_url", label: "Fonte (link oficial)", type: "url", hint: "Deve começar com https://" },
      { name: "external_url", label: "Link externo", type: "url" },
      { name: "cta_label", label: "Texto do botão de ação", type: "text" },
      { name: "cta_url", label: "Link do botão de ação", type: "text", hint: "https://... ou caminho interno, como /comunidade" },
      { name: "verified", label: "Informação verificada em fonte oficial", type: "checkbox" },
      { name: "verification_note", label: "Nota de verificação", type: "textarea", wide: true, hint: "Obrigatória para publicar em VAMOS DENUNCIAR: descreva a documentação analisada." },
      { name: "status", label: "Status de publicação", type: "select", options: CONTENT_STATUS, required: true },
    ],
  },
  oportunidades: {
    table: "opportunities",
    label: "Oportunidades",
    singular: "oportunidade",
    newLabel: "Nova oportunidade",
    roles: ["oportunidades"],
    titleField: "title",
    listColumns: [
      { name: "title", label: "Título" },
      { name: "city", label: "Cidade" },
      { name: "state", label: "UF" },
      { name: "job_type", label: "Tipo", options: JOB_TYPES },
      { name: "origin", label: "Origem", options: ORIGINS },
      { name: "expires_on", label: "Validade" },
      { name: "status", label: "Status", options: OPP_STATUS },
    ],
    statusField: "status",
    statusOptions: OPP_STATUS,
    order: { column: "created_at", ascending: false },
    publicPath: (r) => (r.status === "publicada" || r.status === "preenchida" ? `/oportunidades/${r.id}` : null),
    fields: [
      { name: "title", label: "Título da oportunidade", type: "text", required: true, wide: true },
      { name: "job_type", label: "Tipo de vaga", type: "select", options: JOB_TYPES, required: true },
      { name: "service_type", label: "Tipo de atendimento", type: "select", options: SERVICE_TYPES },
      { name: "city", label: "Cidade", type: "text", required: true },
      { name: "state", label: "Estado", type: "uf", required: true },
      { name: "address_ref", label: "Endereço ou local de referência", type: "text", wide: true },
      { name: "contractor_name", label: "Nome do contratante", type: "text" },
      { name: "pay", label: "Remuneração", type: "text" },
      { name: "phone", label: "Telefone", type: "phone" },
      { name: "whatsapp", label: "WhatsApp", type: "phone" },
      { name: "contact_public", label: "Telefone/WhatsApp autorizado para divulgação", type: "checkbox" },
      { name: "date_start", label: "Data de início", type: "date" },
      { name: "date_end", label: "Data final", type: "date" },
      { name: "schedule", label: "Horário", type: "text" },
      { name: "expires_on", label: "Validade (sai do mural após)", type: "date", required: true },
      { name: "origin", label: "Origem da informação", type: "select", options: ORIGINS, required: true },
      { name: "urgent", label: "Urgente", type: "checkbox" },
      { name: "description", label: "Descrição", type: "textarea", wide: true },
      { name: "notes", label: "Observações", type: "textarea", wide: true },
      { name: "submitter_name", label: "Enviado por (privado)", type: "text" },
      { name: "submitter_contact", label: "Contato de quem enviou (privado)", type: "text" },
      { name: "status", label: "Status", type: "select", options: OPP_STATUS, required: true },
    ],
  },
  cursos: {
    table: "courses",
    label: "Cursos e capacitações",
    singular: "curso",
    newLabel: "Novo curso",
    roles: ["noticias"],
    titleField: "name",
    listColumns: [
      { name: "name", label: "Nome" },
      { name: "kind", label: "Tipo", options: COURSE_KINDS },
      { name: "modality", label: "Modalidade", options: MODALITIES },
      { name: "start_date", label: "Data" },
      { name: "status", label: "Status", options: CONTENT_STATUS },
    ],
    statusField: "status",
    statusOptions: CONTENT_STATUS,
    order: { column: "created_at", ascending: false },
    publicPath: (r) => (r.status === "publicado" ? "/cursos" : null),
    fields: [
      { name: "name", label: "Nome", type: "text", required: true, wide: true },
      { name: "institution", label: "Instituição", type: "text" },
      { name: "kind", label: "Tipo", type: "select", options: COURSE_KINDS, required: true },
      { name: "modality", label: "Modalidade", type: "select", options: MODALITIES, required: true },
      { name: "description", label: "Descrição", type: "textarea", wide: true },
      { name: "city", label: "Cidade", type: "text" },
      { name: "state", label: "Estado", type: "uf" },
      { name: "start_date", label: "Data de início", type: "date" },
      { name: "end_date", label: "Data de término", type: "date" },
      { name: "price", label: "Valor", type: "text" },
      { name: "phone", label: "Telefone", type: "phone" },
      { name: "whatsapp", label: "WhatsApp", type: "phone" },
      { name: "instagram", label: "Instagram", type: "text" },
      { name: "website", label: "Site", type: "url" },
      { name: "signup_url", label: "Link de inscrição", type: "url" },
      { name: "image_url", label: "Imagem", type: "image" },
      { name: "status", label: "Status", type: "select", options: CONTENT_STATUS, required: true },
    ],
  },
  fornecedores: {
    table: "suppliers",
    label: "Fornecedores",
    singular: "fornecedor",
    newLabel: "Novo fornecedor",
    roles: ["noticias"],
    titleField: "name",
    listColumns: [
      { name: "name", label: "Nome" },
      { name: "category", label: "Categoria", options: SUPPLIER_CATEGORIES },
      { name: "sponsored", label: "Patrocinado" },
      { name: "status", label: "Status", options: CONTENT_STATUS },
    ],
    statusField: "status",
    statusOptions: CONTENT_STATUS,
    order: { column: "name", ascending: true },
    publicPath: (r) => (r.status === "publicado" ? "/fornecedores" : null),
    fields: [
      { name: "name", label: "Nome", type: "text", required: true, wide: true },
      { name: "category", label: "Categoria", type: "select", options: SUPPLIER_CATEGORIES, required: true },
      { name: "sponsored", label: "Conteúdo patrocinado", type: "checkbox" },
      { name: "logo_url", label: "Logomarca ou encarte (aparece grande no topo do card)", type: "image" },
      { name: "description", label: "Descrição", type: "textarea", wide: true },
      { name: "products", label: "Produtos e serviços", type: "textarea", wide: true },
      { name: "city", label: "Cidade", type: "text" },
      { name: "state", label: "Estado", type: "uf" },
      { name: "phone", label: "Telefone", type: "phone" },
      { name: "whatsapp", label: "WhatsApp", type: "phone" },
      { name: "instagram", label: "Instagram", type: "text" },
      { name: "website", label: "Site", type: "url" },
      { name: "quote_url", label: "Link de orçamento", type: "url" },
      { name: "images", label: "Imagens (uma URL por linha)", type: "images", wide: true, hint: "Envie em Imagens e cole os links aqui." },
      { name: "status", label: "Status", type: "select", options: CONTENT_STATUS, required: true },
    ],
  },
  eventos: {
    table: "events",
    label: "Agenda e congressos",
    singular: "evento",
    newLabel: "Novo evento",
    roles: ["noticias"],
    titleField: "title",
    listColumns: [
      { name: "title", label: "Título" },
      { name: "start_at", label: "Início" },
      { name: "city", label: "Cidade" },
      { name: "status", label: "Status", options: CONTENT_STATUS },
    ],
    statusField: "status",
    statusOptions: CONTENT_STATUS,
    order: { column: "start_at", ascending: false },
    publicPath: (r) => (r.status === "publicado" ? "/agenda" : null),
    fields: [
      { name: "title", label: "Título", type: "text", required: true, wide: true },
      { name: "start_at", label: "Início", type: "datetime", required: true },
      { name: "end_at", label: "Término", type: "datetime" },
      { name: "location", label: "Local", type: "text" },
      { name: "city", label: "Cidade", type: "text" },
      { name: "state", label: "Estado", type: "uf" },
      { name: "url", label: "Link", type: "url" },
      { name: "image_url", label: "Imagem", type: "image" },
      { name: "description", label: "Descrição", type: "textarea", wide: true },
      { name: "status", label: "Status", type: "select", options: CONTENT_STATUS, required: true },
    ],
  },
};

export { UF_OPTS };
