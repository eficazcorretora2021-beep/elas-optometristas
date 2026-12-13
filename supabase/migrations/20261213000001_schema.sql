-- =====================================================================
-- ELAS OPTOMETRISTAS — Estrutura principal do banco (Supabase/PostgreSQL)
-- Migração 0001: tipos, tabelas, funções de permissão, RLS, auditoria.
-- Execute no SQL Editor do Supabase (ou `supabase db push`).
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.app_role as enum ('admin_geral', 'moderadora', 'oportunidades', 'noticias');
create type public.content_status as enum ('rascunho', 'publicado', 'arquivado');
create type public.opportunity_status as enum ('aguardando', 'publicada', 'preenchida', 'expirada', 'cancelada');
create type public.request_status as enum ('aguardando', 'aprovada', 'recusada', 'info_solicitada');
create type public.moderation_status as enum ('aguardando', 'aprovado', 'recusado');
create type public.highlight_area as enum ('analisar', 'denunciar', 'conhecer');

-- ---------------------------------------------------------------------
-- Utilitário: updated_at automático
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Perfis administrativos (1:1 com auth.users)
-- Ninguém recebe papel automaticamente: a administradora geral atribui.
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role public.app_role,           -- null = sem acesso ao painel
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Funções de permissão (security definer para não recursar no RLS)
create or replace function public.current_app_role()
returns public.app_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active
$$;

-- has_role('x') é verdadeiro para quem tem o papel x OU é administradora geral
create or replace function public.has_role(variadic roles public.app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(
    (select p.role = 'admin_geral' or p.role = any (roles)
       from public.profiles p
      where p.id = auth.uid() and p.active and p.role is not null),
    false)
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active and role is not null)
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role('admin_geral')
$$;

-- Impede que alguém altere o próprio papel ou que não-admins mexam em papéis
create or replace function public.guard_profile_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    return new; -- service role / SQL editor
  end if;
  if not public.is_admin() then
    if new.role is distinct from old.role or new.active is distinct from old.active then
      raise exception 'Somente a administradora geral pode alterar papéis.';
    end if;
  end if;
  if new.id = auth.uid() and new.role is distinct from old.role then
    raise exception 'Não é permitido alterar o próprio papel.';
  end if;
  return new;
end $$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ---------------------------------------------------------------------
-- Log administrativo (somente inserção por gatilho/RPC; ninguém edita)
-- ---------------------------------------------------------------------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);

create or replace function public.log_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_id text;
  v_changed text[];
  v_email text;
begin
  select email into v_email from public.profiles where id = auth.uid();
  if tg_op = 'DELETE' then
    v_id := (to_jsonb(old) ->> 'id');
  else
    v_id := coalesce(to_jsonb(new) ->> 'id', to_jsonb(new) ->> 'key');
  end if;
  if tg_op = 'UPDATE' then
    select array_agg(n.key order by n.key) into v_changed
      from jsonb_each(to_jsonb(new)) n
      join jsonb_each(to_jsonb(old)) o using (key)
     where n.value is distinct from o.value and n.key <> 'updated_at';
    if v_changed is null then
      return new;
    end if;
  end if;
  insert into public.audit_log (actor_id, actor_email, action, entity, entity_id, details)
  values (
    auth.uid(), v_email, lower(tg_op), tg_table_name, v_id,
    case
      when tg_op = 'UPDATE' then jsonb_build_object(
        'campos', v_changed,
        'status', jsonb_build_object('de', to_jsonb(old) -> 'status', 'para', to_jsonb(new) -> 'status'))
      else '{}'::jsonb
    end
  );
  return coalesce(new, old);
end $$;

-- Registro manual de ações (ex.: exportações)
create or replace function public.log_action(p_action text, p_entity text, p_details jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then
    raise exception 'Acesso negado';
  end if;
  insert into public.audit_log (actor_id, actor_email, action, entity, details)
  values (auth.uid(), (select email from public.profiles where id = auth.uid()), p_action, p_entity, coalesce(p_details, '{}'::jsonb));
end $$;

-- ---------------------------------------------------------------------
-- Configurações institucionais e redes sociais (chave/valor)
-- ---------------------------------------------------------------------
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Notícias e os três destaques nacionais
-- ---------------------------------------------------------------------
create table public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 200),
  summary text check (char_length(summary) <= 600),
  body text check (char_length(body) <= 20000),
  image_url text,
  image_alt text,
  image_credit text,
  category text,
  source_name text,
  source_url text check (source_url is null or source_url ~ '^https://'),
  external_url text check (external_url is null or external_url ~ '^https://'),
  published_date date,
  cta_label text,
  cta_url text,
  area public.highlight_area,          -- preenchido = aparece num dos 3 espaços
  status public.content_status not null default 'rascunho',
  verified boolean not null default false,
  verification_note text,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- VAMOS DENUNCIAR: nada é publicado sem verificação documentada
  constraint denunciar_requires_verification check (
    not (area = 'denunciar' and status = 'publicado')
    or (verified and verification_note is not null and char_length(verification_note) >= 10)
  )
);
create index news_status_date_idx on public.news (status, published_date desc);
create index news_area_idx on public.news (area, status);
create trigger news_touch before update on public.news
  for each row execute function public.touch_updated_at();

-- Histórico de versões das notícias
create table public.news_revisions (
  id bigint generated always as identity primary key,
  news_id uuid not null,
  action text not null,
  changed_by uuid,
  changed_at timestamptz not null default now(),
  snapshot jsonb not null
);
create index news_revisions_news_idx on public.news_revisions (news_id, changed_at desc);

create or replace function public.snapshot_news()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.news_revisions (news_id, action, changed_by, snapshot)
  values (coalesce(new.id, old.id), lower(tg_op), auth.uid(), to_jsonb(coalesce(new, old)));
  return coalesce(new, old);
end $$;
create trigger news_snapshot after insert or update or delete on public.news
  for each row execute function public.snapshot_news();

-- Relatos recebidos para a área VAMOS DENUNCIAR (privados, moderados)
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  subject text not null check (char_length(subject) between 5 and 200),
  description text not null check (char_length(description) between 30 and 5000),
  city text check (char_length(city) <= 100),
  state char(2) check (state ~ '^[A-Z]{2}$'),
  evidence_links text check (char_length(evidence_links) <= 2000),
  reporter_name text check (char_length(reporter_name) <= 150),
  reporter_contact text check (char_length(reporter_contact) <= 150),
  consent_truth boolean not null check (consent_truth),
  consent_data boolean not null check (consent_data),
  status text not null default 'recebido'
    check (status in ('recebido', 'em_analise', 'documentacao_solicitada', 'procedente', 'improcedente', 'arquivado')),
  moderator_note text,
  handled_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger reports_touch before update on public.reports
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Mural nacional de oportunidades
-- ---------------------------------------------------------------------
create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 5 and 160),
  job_type text not null check (job_type in (
    'diaria', 'vaga_fixa', 'plantao', 'substituicao', 'acao_especifica',
    'atendimento_otica', 'atendimento_empresarial', 'campanha_saude_visual', 'parceria')),
  service_type text check (service_type in ('otica', 'acao_especifica', 'empresarial', 'campanha', 'outro')),
  city text not null check (char_length(city) between 2 and 100),
  state char(2) not null check (state ~ '^[A-Z]{2}$'),
  region text check (region in ('Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul')),
  address_ref text check (char_length(address_ref) <= 200),
  contractor_name text check (char_length(contractor_name) <= 150),
  phone text check (phone is null or phone ~ '^[0-9]{10,13}$'),
  whatsapp text check (whatsapp is null or whatsapp ~ '^[0-9]{10,13}$'),
  contact_public boolean not null default false,   -- autorização para divulgar telefone/WhatsApp
  date_start date,
  date_end date,
  schedule text check (char_length(schedule) <= 120),
  pay text check (char_length(pay) <= 120),
  description text check (char_length(description) <= 4000),
  origin text not null default 'outro' check (origin in (
    'contratante_direto', 'grupo_whatsapp', 'grupo_profissional', 'instagram', 'indicacao', 'outro')),
  notes text check (char_length(notes) <= 1000),
  urgent boolean not null default false,
  status public.opportunity_status not null default 'aguardando',
  expires_on date not null default (current_date + 30),
  -- dados privados de quem enviou (nunca exibidos publicamente)
  submitter_name text check (char_length(submitter_name) <= 150),
  submitter_contact text check (char_length(submitter_contact) <= 150),
  reviewed_by uuid references public.profiles (id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dates_ok check (date_end is null or date_start is null or date_end >= date_start)
);
create index opportunities_public_idx on public.opportunities (status, expires_on, state);
create trigger opportunities_touch before update on public.opportunities
  for each row execute function public.touch_updated_at();

-- Validade automática: muda para "expirada" sem apagar o histórico
create or replace function public.expire_opportunities()
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.opportunities set status = 'expirada'
   where status in ('publicada', 'aguardando') and expires_on < current_date;
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------------
-- Cursos e capacitações
-- ---------------------------------------------------------------------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 200),
  institution text check (char_length(institution) <= 200),
  description text check (char_length(description) <= 4000),
  kind text not null default 'curso' check (kind in ('curso', 'congresso', 'workshop', 'palestra', 'evento')),
  modality text not null default 'online' check (modality in ('online', 'presencial', 'hibrido')),
  city text, state char(2) check (state is null or state ~ '^[A-Z]{2}$'),
  start_date date, end_date date,
  price text,
  phone text, whatsapp text, instagram text,
  website text check (website is null or website ~ '^https?://'),
  signup_url text check (signup_url is null or signup_url ~ '^https?://'),
  image_url text,
  status public.content_status not null default 'rascunho',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger courses_touch before update on public.courses
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Fornecedores e equipamentos
-- ---------------------------------------------------------------------
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 200),
  category text not null check (category in (
    'equipamentos', 'instrumentos', 'materiais', 'lentes', 'acessorios', 'manutencao', 'empresas')),
  logo_url text,
  description text check (char_length(description) <= 4000),
  products text check (char_length(products) <= 2000),
  city text, state char(2) check (state is null or state ~ '^[A-Z]{2}$'),
  phone text, whatsapp text, instagram text,
  website text check (website is null or website ~ '^https?://'),
  quote_url text check (quote_url is null or quote_url ~ '^https?://'),
  images text[] not null default '{}',
  sponsored boolean not null default false,
  status public.content_status not null default 'rascunho',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger suppliers_touch before update on public.suppliers
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Histórias e depoimentos (enviados pelo público, aprovados pela moderação)
-- ---------------------------------------------------------------------
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 150),
  photo_path text,                 -- caminho no bucket privado "submissions"
  photo_url text,                  -- URL pública, preenchida somente após aprovação
  city text check (char_length(city) <= 100),
  state char(2) check (state is null or state ~ '^[A-Z]{2}$'),
  region text,
  education text check (char_length(education) <= 120),
  experience text check (char_length(experience) <= 60),
  instagram text check (char_length(instagram) <= 60),
  phone text check (phone is null or phone ~ '^[0-9]{10,13}$'),
  phone_public boolean not null default false,
  title text not null check (char_length(title) between 3 and 160),
  story text not null check (char_length(story) between 50 and 6000),
  learnings text check (char_length(learnings) <= 2000),
  message text check (char_length(message) <= 600),
  consent_publication boolean not null check (consent_publication),
  consent_image boolean not null default false,
  status public.moderation_status not null default 'aguardando',
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger testimonials_touch before update on public.testimonials
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Administradoras do WhatsApp (NÃO são credenciais de acesso)
-- ---------------------------------------------------------------------
create table public.whatsapp_admins (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (phone ~ '^[0-9]{10,13}$'),
  active boolean not null default true,
  profile_id uuid references public.profiles (id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger whatsapp_admins_touch before update on public.whatsapp_admins
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Solicitações de ingresso na comunidade
-- ---------------------------------------------------------------------
create table public.membership_requests (
  id uuid primary key default gen_random_uuid(),
  protocol text not null unique check (protocol ~ '^EO-[A-Z0-9]{8}$'),
  token_hash text not null check (char_length(token_hash) = 64),
  full_name text not null check (char_length(full_name) between 5 and 150),
  city text not null check (char_length(city) between 2 and 100),
  state char(2) not null check (state ~ '^[A-Z]{2}$'),
  region text not null check (region in ('Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul')),
  phone text not null check (phone ~ '^[0-9]{10,13}$'),
  education text not null check (education in ('tecnica', 'tecnologa', 'bacharel', 'outra')),
  education_other text check (char_length(education_other) <= 120),
  institution text check (char_length(institution) <= 150),
  instagram text check (char_length(instagram) <= 60),
  photo_path text check (photo_path is null or photo_path ~ '^membros/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$'),
  bio text check (char_length(bio) <= 1000),
  consent_data boolean not null check (consent_data),
  consent_privacy boolean not null check (consent_privacy),
  consent_image boolean not null default false,  -- autorização independente de imagem
  consent_map boolean not null default false,    -- aparecer (cidade/estado) no mapa
  status public.request_status not null default 'aguardando',
  message_to_applicant text check (char_length(message_to_applicant) <= 1000),
  internal_note text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  whatsapp_admin_id uuid references public.whatsapp_admins (id) on delete set null,
  decided_at timestamptz,
  invite_link text check (invite_link is null or invite_link ~ '^https://'),
  invite_status text not null default 'nao_enviado'
    check (invite_status in ('nao_enviado', 'enviado', 'aceito', 'nao_aceito', 'expirado')),
  invite_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index membership_status_idx on public.membership_requests (status, created_at desc);
create trigger membership_touch before update on public.membership_requests
  for each row execute function public.touch_updated_at();

-- Consulta de situação pela própria candidata (protocolo + código secreto)
create or replace function public.get_membership_status(p_protocol text, p_token text)
returns table (status public.request_status, first_name text, message text, invite_link text, decided_at timestamptz)
language sql stable security definer set search_path = public, extensions as $$
  select r.status,
         split_part(r.full_name, ' ', 1),
         case when r.status in ('info_solicitada', 'aprovada') then r.message_to_applicant end,
         case when r.status = 'aprovada' then r.invite_link end,
         r.decided_at
    from public.membership_requests r
   where r.protocol = upper(trim(p_protocol))
     and r.token_hash = encode(digest(trim(p_token), 'sha256'), 'hex')
$$;

-- Mapa nacional: somente contagens agregadas de integrantes aprovadas que autorizaram
create or replace function public.public_member_map()
returns table (state char(2), city text, region text, education text, total bigint)
language sql stable security definer set search_path = public as $$
  select r.state, initcap(lower(trim(r.city))), r.region, r.education, count(*)
    from public.membership_requests r
   where r.status = 'aprovada' and r.consent_map
   group by 1, 2, 3, 4
$$;

-- ---------------------------------------------------------------------
-- Contato, LGPD, sugestões, newsletter, eventos (áreas de ativação gradual)
-- ---------------------------------------------------------------------
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 150),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or phone ~ '^[0-9]{10,13}$'),
  subject text not null check (char_length(subject) between 2 and 160),
  message text not null check (char_length(message) between 10 and 4000),
  kind text not null default 'contato' check (kind in ('contato', 'sugestao')),
  status text not null default 'novo' check (status in ('novo', 'respondido', 'arquivado')),
  created_at timestamptz not null default now()
);

create table public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 150),
  contact text not null check (char_length(contact) between 5 and 150),
  protocol text check (char_length(protocol) <= 20),
  request_type text not null check (request_type in ('acesso', 'correcao', 'exclusao', 'revogacao', 'outro')),
  details text check (char_length(details) <= 3000),
  status text not null default 'recebida' check (status in ('recebida', 'em_atendimento', 'concluida', 'indeferida')),
  response_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger privacy_touch before update on public.privacy_requests
  for each row execute function public.touch_updated_at();

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name text check (char_length(name) <= 150),
  consent boolean not null check (consent),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 200),
  description text,
  start_at timestamptz not null,
  end_at timestamptz,
  location text,
  city text, state char(2),
  url text check (url is null or url ~ '^https?://'),
  image_url text,
  status public.content_status not null default 'rascunho',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger events_touch before update on public.events
  for each row execute function public.touch_updated_at();

-- Proteção contra spam: limite de envios por origem (IP com hash)
create table public.submission_log (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  kind text not null,
  created_at timestamptz not null default now()
);
create index submission_log_idx on public.submission_log (ip_hash, kind, created_at desc);

create or replace function public.register_submission(p_ip_hash text, p_kind text, p_max integer default 5, p_window_minutes integer default 60)
returns boolean language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if p_ip_hash is null or char_length(p_ip_hash) <> 64 then
    return false;
  end if;
  delete from public.submission_log where created_at < now() - interval '2 days';
  select count(*) into n from public.submission_log
   where ip_hash = p_ip_hash and kind = p_kind
     and created_at > now() - make_interval(mins => p_window_minutes);
  if n >= least(greatest(p_max, 1), 20) then
    return false;
  end if;
  insert into public.submission_log (ip_hash, kind) values (p_ip_hash, left(p_kind, 40));
  return true;
end $$;

-- ---------------------------------------------------------------------
-- Visões públicas (sem dados privados)
-- ---------------------------------------------------------------------
create view public.public_opportunities
with (security_barrier = true) as
select id, title, job_type, service_type, city, state, region, address_ref, contractor_name,
       case when contact_public then phone end as phone,
       case when contact_public then whatsapp end as whatsapp,
       date_start, date_end, schedule, pay, description, origin, notes, urgent,
       status, expires_on, published_at, created_at,
       (origin = 'contratante_direto') as direct_source
  from public.opportunities
 where status in ('publicada', 'preenchida')
   and expires_on >= current_date;

create view public.public_testimonials
with (security_barrier = true) as
select id, name,
       case when consent_image then photo_url end as photo_url,
       city, state, region, education, experience, instagram,
       case when phone_public then phone end as phone,
       title, story, learnings, message, reviewed_at, created_at
  from public.testimonials
 where status = 'aprovado';

-- ---------------------------------------------------------------------
-- Auditoria automática
-- ---------------------------------------------------------------------
create trigger audit_profiles after insert or update or delete on public.profiles for each row execute function public.log_change();
create trigger audit_site_settings after insert or update or delete on public.site_settings for each row execute function public.log_change();
create trigger audit_news after insert or update or delete on public.news for each row execute function public.log_change();
create trigger audit_reports after update or delete on public.reports for each row execute function public.log_change();
create trigger audit_opportunities after insert or update or delete on public.opportunities for each row execute function public.log_change();
create trigger audit_courses after insert or update or delete on public.courses for each row execute function public.log_change();
create trigger audit_suppliers after insert or update or delete on public.suppliers for each row execute function public.log_change();
create trigger audit_testimonials after update or delete on public.testimonials for each row execute function public.log_change();
create trigger audit_whatsapp_admins after insert or update or delete on public.whatsapp_admins for each row execute function public.log_change();
create trigger audit_membership after update or delete on public.membership_requests for each row execute function public.log_change();
create trigger audit_privacy after update or delete on public.privacy_requests for each row execute function public.log_change();
create trigger audit_events after insert or update or delete on public.events for each row execute function public.log_change();

-- =====================================================================
-- RLS — Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.audit_log enable row level security;
alter table public.site_settings enable row level security;
alter table public.news enable row level security;
alter table public.news_revisions enable row level security;
alter table public.reports enable row level security;
alter table public.opportunities enable row level security;
alter table public.courses enable row level security;
alter table public.suppliers enable row level security;
alter table public.testimonials enable row level security;
alter table public.whatsapp_admins enable row level security;
alter table public.membership_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.privacy_requests enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.events enable row level security;
alter table public.submission_log enable row level security;

-- Perfis
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Log (somente leitura para administradora geral)
create policy audit_select on public.audit_log for select to authenticated using (public.is_admin());

-- Configurações: leitura pública, escrita pela administradora geral
create policy settings_read on public.site_settings for select to anon, authenticated using (true);
create policy settings_write on public.site_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Notícias
create policy news_public_read on public.news for select to anon, authenticated
  using (status = 'publicado' or public.has_role('noticias', 'moderadora'));
create policy news_insert on public.news for insert to authenticated
  with check (
    public.has_role('noticias')
    and (area is distinct from 'denunciar' or status <> 'publicado' or public.has_role('moderadora')));
create policy news_update on public.news for update to authenticated
  using (public.has_role('noticias') or (area = 'denunciar' and public.has_role('moderadora')))
  with check (
    (public.has_role('noticias') or (area = 'denunciar' and public.has_role('moderadora')))
    and (area is distinct from 'denunciar' or status <> 'publicado' or public.has_role('moderadora')));
create policy news_delete on public.news for delete to authenticated using (public.is_admin());

create policy news_rev_read on public.news_revisions for select to authenticated
  using (public.has_role('noticias', 'moderadora'));

-- Relatos (denúncias): público só envia; moderação lê e trata
create policy reports_insert on public.reports for insert to anon, authenticated
  with check (status = 'recebido' and moderator_note is null and handled_by is null);
create policy reports_staff on public.reports for select to authenticated using (public.has_role('moderadora'));
create policy reports_update on public.reports for update to authenticated
  using (public.has_role('moderadora')) with check (public.has_role('moderadora'));
create policy reports_delete on public.reports for delete to authenticated using (public.is_admin());

-- Oportunidades: leitura pública pela visão; envio público entra como "aguardando"
create policy opp_insert_public on public.opportunities for insert to anon, authenticated
  with check (status = 'aguardando' and reviewed_by is null and published_at is null);
create policy opp_staff_select on public.opportunities for select to authenticated using (public.has_role('oportunidades'));
create policy opp_staff_insert on public.opportunities for insert to authenticated with check (public.has_role('oportunidades'));
create policy opp_staff_update on public.opportunities for update to authenticated
  using (public.has_role('oportunidades')) with check (public.has_role('oportunidades'));
create policy opp_staff_delete on public.opportunities for delete to authenticated using (public.is_admin());

-- Cursos / Fornecedores / Eventos: leitura pública do que está publicado
create policy courses_read on public.courses for select to anon, authenticated
  using (status = 'publicado' or public.has_role('noticias'));
create policy courses_write on public.courses for all to authenticated
  using (public.has_role('noticias')) with check (public.has_role('noticias'));

create policy suppliers_read on public.suppliers for select to anon, authenticated
  using (status = 'publicado' or public.has_role('noticias'));
create policy suppliers_write on public.suppliers for all to authenticated
  using (public.has_role('noticias')) with check (public.has_role('noticias'));

create policy events_read on public.events for select to anon, authenticated
  using (status = 'publicado' or public.has_role('noticias'));
create policy events_write on public.events for all to authenticated
  using (public.has_role('noticias')) with check (public.has_role('noticias'));

-- Depoimentos: público envia; moderação aprova; exibição pela visão
create policy testimonials_insert on public.testimonials for insert to anon, authenticated
  with check (status = 'aguardando' and photo_url is null and reviewed_by is null);
create policy testimonials_staff on public.testimonials for select to authenticated using (public.has_role('moderadora'));
create policy testimonials_update on public.testimonials for update to authenticated
  using (public.has_role('moderadora')) with check (public.has_role('moderadora'));
create policy testimonials_delete on public.testimonials for delete to authenticated using (public.has_role('moderadora'));

-- Administradoras do WhatsApp
create policy wa_admins_read on public.whatsapp_admins for select to authenticated using (public.is_staff());
create policy wa_admins_write on public.whatsapp_admins for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Solicitações de ingresso: público só envia; moderação analisa
create policy membership_insert on public.membership_requests for insert to anon, authenticated
  with check (
    status = 'aguardando' and reviewed_by is null and decided_at is null
    and invite_link is null and internal_note is null and message_to_applicant is null);
create policy membership_staff on public.membership_requests for select to authenticated using (public.has_role('moderadora'));
create policy membership_update on public.membership_requests for update to authenticated
  using (public.has_role('moderadora')) with check (public.has_role('moderadora'));
create policy membership_delete on public.membership_requests for delete to authenticated using (public.is_admin());

-- Contato e sugestões
create policy contact_insert on public.contact_messages for insert to anon, authenticated with check (status = 'novo');
create policy contact_staff on public.contact_messages for select to authenticated using (public.has_role('moderadora'));
create policy contact_update on public.contact_messages for update to authenticated
  using (public.has_role('moderadora')) with check (public.has_role('moderadora'));

-- LGPD
create policy privacy_insert on public.privacy_requests for insert to anon, authenticated
  with check (status = 'recebida' and response_note is null);
create policy privacy_admin on public.privacy_requests for select to authenticated using (public.is_admin());
create policy privacy_update on public.privacy_requests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Newsletter
create policy newsletter_insert on public.newsletter_subscribers for insert to anon, authenticated with check (active);
create policy newsletter_admin on public.newsletter_subscribers for select to authenticated using (public.is_admin());
create policy newsletter_admin_upd on public.newsletter_subscribers for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy newsletter_admin_del on public.newsletter_subscribers for delete to authenticated using (public.is_admin());

-- submission_log: sem políticas = ninguém acessa diretamente (só pela função)

-- ---------------------------------------------------------------------
-- Permissões de execução e visões
-- ---------------------------------------------------------------------
revoke all on function public.expire_opportunities() from public, anon, authenticated;
revoke all on function public.log_change() from public, anon, authenticated;
revoke all on function public.snapshot_news() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.get_membership_status(text, text) to anon, authenticated;
grant execute on function public.public_member_map() to anon, authenticated;
grant execute on function public.register_submission(text, text, integer, integer) to anon, authenticated;
grant execute on function public.log_action(text, text, jsonb) to authenticated;
grant execute on function public.has_role(public.app_role[]) to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.current_app_role() to authenticated;

grant select on public.public_opportunities to anon, authenticated;
grant select on public.public_testimonials to anon, authenticated;
-- tabelas sensíveis: anon nunca lê diretamente (RLS já bloqueia; reforço)
revoke select on public.membership_requests from anon;
revoke select on public.submission_log from anon, authenticated;
revoke all on public.audit_log from anon;
