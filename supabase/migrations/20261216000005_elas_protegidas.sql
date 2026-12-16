-- =====================================================================
-- Migração 0005: ELAS PROTEGIDAS (cotações de seguros pela corretora)
--
-- Separação de dados: as solicitações de seguro só podem ser lidas por
-- pessoas autorizadas pela corretora (tabela corretora_members). Nem a
-- administradora geral da comunidade lê esses dados, a menos que a
-- corretora a autorize.
-- =====================================================================

-- Função do painel só para a equipe da corretora (sem acesso à comunidade).
alter type public.app_role add value if not exists 'corretora';

-- ---------------------------------------------------------------------
-- Equipe autorizada pela corretora
-- ---------------------------------------------------------------------
create table if not exists public.corretora_members (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  added_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create or replace function public.is_corretora()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.corretora_members m
      join public.profiles p on p.id = m.user_id
     where m.user_id = auth.uid() and p.active and p.role is not null
  )
$$;
revoke all on function public.is_corretora() from public, anon;
grant execute on function public.is_corretora() to authenticated;

-- ---------------------------------------------------------------------
-- Configurações da corretora (WhatsApp oficial, identificação, SUSEP)
-- Leitura pública (o número é usado no botão do WhatsApp); escrita só da corretora.
-- ---------------------------------------------------------------------
create table if not exists public.corretora_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

-- ---------------------------------------------------------------------
-- Solicitações de cotação
-- ---------------------------------------------------------------------
create table if not exists public.insurance_requests (
  id uuid primary key default gen_random_uuid(),
  protocol text not null unique,
  modality text not null check (modality in ('vida', 'otica', 'gabinete', 'residencial', 'equipamentos', 'auto')),
  full_name text not null check (char_length(full_name) between 3 and 150),
  phone text not null check (char_length(phone) between 10 and 20),
  email text check (email is null or char_length(email) <= 160),
  cep text not null check (cep ~ '^[0-9]{8}$'),
  street text check (street is null or char_length(street) <= 200),
  number text check (number is null or char_length(number) <= 20),
  complement text check (complement is null or char_length(complement) <= 100),
  district text check (district is null or char_length(district) <= 100),
  city text not null check (char_length(city) between 2 and 100),
  state text not null check (char_length(state) = 2),
  region text,
  contact_time text check (contact_time is null or char_length(contact_time) <= 60),
  details jsonb not null default '{}'::jsonb check (pg_column_size(details) < 20000),
  consent_privacy boolean not null default false,
  consent_share boolean not null default false,
  consent_at timestamptz not null default now(),
  status text not null default 'pendente'
    check (status in ('pendente', 'em_atendimento', 'cotacao_enviada', 'proposta_aceita', 'encerrada')),
  insurer_consulted text check (insurer_consulted is null or char_length(insurer_consulted) <= 200),
  proposal_value numeric(14, 2) check (proposal_value is null or proposal_value >= 0),
  return_date date,
  commercial_notes text check (commercial_notes is null or char_length(commercial_notes) <= 5000),
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);
create index if not exists insurance_requests_created_idx on public.insurance_requests (created_at desc);
create index if not exists insurance_requests_filter_idx on public.insurance_requests (status, modality, state);

create or replace function public.insurance_touch()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  if new.status = 'encerrada' and old.status is distinct from 'encerrada' then
    new.closed_at := now();
  elsif new.status <> 'encerrada' then
    new.closed_at := null;
  end if;
  -- Dados enviados pela interessada não podem ser alterados pelo painel.
  new.protocol := old.protocol; new.modality := old.modality; new.full_name := old.full_name;
  new.phone := old.phone; new.email := old.email; new.cep := old.cep; new.details := old.details;
  new.consent_privacy := old.consent_privacy; new.consent_share := old.consent_share;
  new.consent_at := old.consent_at; new.created_at := old.created_at;
  return new;
end $$;
drop trigger if exists insurance_requests_touch on public.insurance_requests;
create trigger insurance_requests_touch before update on public.insurance_requests
  for each row execute function public.insurance_touch();

create or replace function public.corretora_settings_touch()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists corretora_settings_touch on public.corretora_settings;
create trigger corretora_settings_touch before insert or update on public.corretora_settings
  for each row execute function public.corretora_settings_touch();

-- Registro de operações administrativas (no histórico só entram nomes de campos e status, sem os dados).
drop trigger if exists audit_insurance_requests on public.insurance_requests;
create trigger audit_insurance_requests after update or delete on public.insurance_requests
  for each row execute function public.log_change();
drop trigger if exists audit_corretora_members on public.corretora_members;
create trigger audit_corretora_members after insert or delete on public.corretora_members
  for each row execute function public.log_change();
drop trigger if exists audit_corretora_settings on public.corretora_settings;
create trigger audit_corretora_settings after insert or update or delete on public.corretora_settings
  for each row execute function public.log_change();

-- ---------------------------------------------------------------------
-- Política de retenção: apaga solicitações encerradas há mais de 12 meses
-- e qualquer solicitação com mais de 24 meses sem proposta aceita.
-- ---------------------------------------------------------------------
create or replace function public.insurance_retention()
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not public.is_corretora() then
    raise exception 'Acesso negado';
  end if;
  delete from public.insurance_requests
   where (status = 'encerrada' and closed_at < now() - interval '12 months')
      or (status <> 'proposta_aceita' and created_at < now() - interval '24 months');
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.insurance_retention() from public, anon;
grant execute on function public.insurance_retention() to authenticated;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.corretora_members enable row level security;
alter table public.corretora_settings enable row level security;
alter table public.insurance_requests enable row level security;

drop policy if exists corretora_members_all on public.corretora_members;
create policy corretora_members_all on public.corretora_members for all to authenticated
  using (public.is_corretora()) with check (public.is_corretora());

drop policy if exists corretora_settings_read on public.corretora_settings;
create policy corretora_settings_read on public.corretora_settings for select to anon, authenticated using (true);
drop policy if exists corretora_settings_write on public.corretora_settings;
create policy corretora_settings_write on public.corretora_settings for all to authenticated
  using (public.is_corretora()) with check (public.is_corretora());

-- Visitantes só podem CRIAR solicitações pendentes, com os dois consentimentos.
drop policy if exists insurance_insert_public on public.insurance_requests;
create policy insurance_insert_public on public.insurance_requests for insert to anon, authenticated
  with check (
    status = 'pendente' and consent_privacy and consent_share
    and insurer_consulted is null and proposal_value is null and return_date is null
    and commercial_notes is null and closed_at is null and updated_by is null
  );
drop policy if exists insurance_select on public.insurance_requests;
create policy insurance_select on public.insurance_requests for select to authenticated using (public.is_corretora());
drop policy if exists insurance_update on public.insurance_requests;
create policy insurance_update on public.insurance_requests for update to authenticated
  using (public.is_corretora()) with check (public.is_corretora());
drop policy if exists insurance_delete on public.insurance_requests;
create policy insurance_delete on public.insurance_requests for delete to authenticated using (public.is_corretora());

revoke all on public.insurance_requests from anon;
grant insert on public.insurance_requests to anon;
grant select, insert, update, delete on public.insurance_requests to authenticated;
revoke all on public.corretora_members from anon;
grant select, insert, delete on public.corretora_members to authenticated;
revoke insert, update, delete on public.corretora_settings from anon;
grant select on public.corretora_settings to anon;
grant select, insert, update, delete on public.corretora_settings to authenticated;
