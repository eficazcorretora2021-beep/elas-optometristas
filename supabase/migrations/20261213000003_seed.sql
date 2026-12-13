-- =====================================================================
-- Migração 0003: dados iniciais
--  - Configurações institucionais e áreas de ativação gradual
--  - Administradoras iniciais do WhatsApp
--  - Pauta inicial sobre o PL 5471/2026 (fontes oficiais do Senado Federal,
--    conferidas em 13/12/2026). Revise antes de divulgar amplamente.
-- =====================================================================

insert into public.site_settings (key, value) values
('institucional', jsonb_build_object(
  'nome', 'ELAS OPTOMETRISTAS',
  'slogan', 'Uma visão. Muitas mulheres. Uma profissão mais forte.',
  'subtitulo', 'Rede Nacional de Mulheres Optometristas',
  'apresentacao', 'A ELAS OPTOMETRISTAS é uma rede nacional e independente que une mulheres da Optometria de todo o Brasil. Aqui compartilhamos oportunidades, conhecimento, experiências, cursos e fornecedores, e acompanhamos juntas os debates que definem o futuro da nossa profissão.',
  'missao', 'Fortalecer a presença feminina na Optometria brasileira por meio da informação confiável, da troca de oportunidades e da união entre profissionais.',
  'email_contato', '',
  'email_privacidade', ''
)),
('redes_sociais', jsonb_build_object(
  'instagram_usuario', '',
  'instagram_url', '',
  'whatsapp_publico', '',
  'facebook_url', '',
  'linkedin_url', '',
  'youtube_url', ''
)),
('recursos', jsonb_build_object(
  'banco_talentos', false,
  'agenda_eventos', true,
  'biblioteca', false,
  'enquetes', false,
  'networking', false,
  'empreendedoras', false,
  'sugestoes', true,
  'congressos', true,
  'patrocinadores', false,
  'newsletter', true,
  'mapa', true
)),
('seo', jsonb_build_object(
  'google_site_verification', '',
  'analytics_id', ''
))
on conflict (key) do nothing;

-- Administradoras iniciais do WhatsApp (telefones NÃO são credenciais)
insert into public.whatsapp_admins (name, phone, notes) values
  ('Alexandra', '5511984742297', 'Responsável inicial'),
  ('Carol Stoian', '5511964610104', 'Responsável inicial'),
  ('Rita Pardo', '5511994320194', 'Responsável inicial');

-- ---------------------------------------------------------------------
-- Pauta inicial — fatos conferidos nas páginas oficiais do Senado Federal
-- ---------------------------------------------------------------------
insert into public.news
  (slug, title, summary, body, image_url, image_alt, image_credit, category, source_name, source_url, external_url,
   published_date, cta_label, cta_url, area, status, verified, verification_note)
values
(
  'pl-5471-2026-regulamentacao-da-optometria-no-senado',
  'PL 5471/2026: o projeto que regulamenta a profissão de optometrista',
  'O Projeto de Lei 5471/2026, apresentado no Senado Federal, propõe regulamentar o exercício da profissão de optometrista. Ele tramita na Comissão de Assuntos Sociais (CAS), em decisão terminativa.',
  E'O que diz a página oficial do Senado Federal sobre o projeto:\n\n'
  '• Ementa: "Regulamenta o exercício da profissão de optometrista e dá outras providências."\n'
  '• Autoria: Senador Sargento Reginauro (PSDB/CE).\n'
  '• Apresentação: 24/09/2026.\n'
  '• Situação: em tramitação na Comissão de Assuntos Sociais (CAS), em decisão terminativa (art. 91, I, do Regimento Interno).\n'
  '• Relatoria: distribuído ao Senador Plínio Valério em 18/11/2026.\n'
  '• Em 02/12/2026 a CAS aprovou o Requerimento nº 105/2026, que pede audiência pública para instruir o projeto. A situação registrada é "aguardando audiência pública".\n'
  '• Em 08/12/2026 foi apresentado o Requerimento nº 111/2026 (aditamento), que pede a inclusão de convidados na audiência pública.\n\n'
  'Vamos analisar juntas: leia o texto integral no site do Senado antes de formar opinião, acompanhe a data da audiência pública e compartilhe com colegas apenas informações com fonte.',
  '/imagens/temas/legislacao.svg',
  'Ilustração de documento legislativo com o símbolo de um olho',
  'Ilustração original ELAS OPTOMETRISTAS',
  'Regulamentação',
  'Senado Federal — página da matéria PL 5471/2026',
  'https://www25.senado.leg.br/web/atividade/materias/-/materia/175863',
  'https://www25.senado.leg.br/web/atividade/materias/-/materia/175863',
  '2026-12-13',
  'Acompanhar a tramitação',
  'https://www25.senado.leg.br/web/atividade/materias/-/materia/175863',
  'analisar', 'publicado', true,
  'Dados conferidos em 13/12/2026 na página oficial da matéria no Senado Federal.'
),
(
  'consulta-publica-pl-5471-2026-e-cidadania',
  'Conheça a consulta pública do PL 5471/2026 no e-Cidadania',
  'O Senado mantém uma consulta pública sobre o PL 5471/2026 no portal e-Cidadania. Qualquer cidadã pode registrar sua opinião. O resultado não tem caráter vinculante.',
  E'O portal e-Cidadania, do Senado Federal, permite que qualquer pessoa registre se é a favor ou contra uma proposta em tramitação.\n\n'
  'Como participar:\n'
  '1. Acesse a página da consulta pelo botão abaixo.\n'
  '2. Faça login com sua conta gov.br ou cadastro do e-Cidadania.\n'
  '3. Leia a ementa e o texto do projeto.\n'
  '4. Registre sua opinião.\n\n'
  'Importante: a consulta pública é um instrumento de participação. O resultado não obriga a decisão das senadoras e senadores, e a votação do projeto acontece na comissão.',
  '/imagens/temas/participacao.svg',
  'Ilustração de mãos levantadas e um balão de diálogo',
  'Ilustração original ELAS OPTOMETRISTAS',
  'Participação cidadã',
  'Senado Federal — e-Cidadania',
  'https://www12.senado.leg.br/ecidadania/visualizacaomateria?id=175863',
  'https://www12.senado.leg.br/ecidadania/visualizacaomateria?id=175863',
  '2026-12-13',
  'Participar da consulta',
  'https://www12.senado.leg.br/ecidadania/visualizacaomateria?id=175863',
  'conhecer', 'publicado', true,
  'Página oficial do e-Cidadania conferida em 13/12/2026.'
),
(
  'canal-de-relatos-com-moderacao',
  'Vamos denunciar com responsabilidade: canal de relatos moderado',
  'Recebeu ou presenciou uma irregularidade relacionada à profissão? Envie seu relato com documentação. Nada é publicado sem análise da moderação.',
  E'Este espaço existe para dar visibilidade a problemas reais que afetam as profissionais da Optometria, sempre com responsabilidade.\n\n'
  'Como funciona:\n'
  '• Você envia um relato pelo formulário, com o máximo de documentação possível (links, prints, documentos públicos).\n'
  '• A moderação analisa o material e pode pedir informações complementares.\n'
  '• Nenhuma acusação contra pessoas ou empresas é publicada sem análise, documentação e verificação.\n'
  '• Relatos sem comprovação não são publicados.\n\n'
  'Em situações de risco ou crime, procure também os canais oficiais competentes.',
  '/imagens/temas/denuncia.svg',
  'Ilustração de uma lupa sobre um documento com selo de verificação',
  'Ilustração original ELAS OPTOMETRISTAS',
  'Moderação',
  'ELAS OPTOMETRISTAS',
  null, null,
  '2026-12-13',
  'Enviar um relato',
  '/denunciar',
  'denunciar', 'publicado', true,
  'Texto institucional sobre o funcionamento do canal; não contém acusações.'
),
(
  'cas-aprova-audiencia-publica-sobre-pl-5471-2026',
  'Comissão de Assuntos Sociais aprova audiência pública sobre o PL 5471/2026',
  'Em 02/12/2026, a CAS do Senado aprovou o Requerimento nº 105/2026, dos senadores Dr. Hiran (PP/RR) e Damares Alves (Republicanos/DF), para realizar audiência pública sobre o projeto que regulamenta a profissão de optometrista.',
  E'Segundo a página oficial do Senado Federal:\n\n'
  '• 23/11/2026: o Requerimento nº 105/2026-CAS foi apresentado pelo Senador Dr. Hiran (PP/RR), com a Senadora Damares Alves (Republicanos/DF) como subscritora, para realizar audiência pública destinada a instruir o PL 5471/2026.\n'
  '• 02/12/2026: o requerimento foi aprovado na 57ª Reunião (extraordinária) da Comissão de Assuntos Sociais.\n'
  '• 08/12/2026: foi apresentado o Requerimento nº 111/2026, de aditamento, para incluir convidados na audiência.\n\n'
  'A data da audiência ainda deve ser confirmada pela comissão. Acompanhe pelo site do Senado.',
  '/imagens/temas/audiencia.svg',
  'Ilustração de um plenário com microfone',
  'Ilustração original ELAS OPTOMETRISTAS',
  'Regulamentação',
  'Senado Federal — REQ 105/2026-CAS',
  'https://www25.senado.leg.br/web/atividade/materias/-/materia/176523',
  'https://www25.senado.leg.br/web/atividade/materias/-/materia/176523',
  '2026-12-13',
  'Ver requerimento',
  'https://www25.senado.leg.br/web/atividade/materias/-/materia/176523',
  null, 'publicado', true,
  'Dados conferidos em 13/12/2026 nas páginas oficiais do Senado Federal.'
);
