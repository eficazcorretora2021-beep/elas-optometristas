-- Testes de segurança (RLS). Cada bloco falha com exceção se a regra não for respeitada.
\set ON_ERROR_STOP 1
grant usage on schema extensions to anon, authenticated; -- como no Supabase
-- Usuárias de teste
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-00000000000a','geral@teste'),
 ('00000000-0000-0000-0000-00000000000b','mod@teste'),
 ('00000000-0000-0000-0000-00000000000c','opp@teste'),
 ('00000000-0000-0000-0000-00000000000d','news@teste'),
 ('00000000-0000-0000-0000-00000000000e','semPapel@teste');
update public.profiles set role='admin_geral' where email='geral@teste';
update public.profiles set role='moderadora' where email='mod@teste';
update public.profiles set role='oportunidades' where email='opp@teste';
update public.profiles set role='noticias' where email='news@teste';

-- ===== VISITANTE (anon) =====
set role anon; set request.jwt.claim.sub = '';
do $$ begin
  assert (select count(*) from public.news) = 4, 'anon deve ver 4 notícias publicadas';
end $$;
-- não pode criar notícia
do $$ begin
  begin insert into public.news(slug,title,status) values ('x-x','Teste','publicado'); raise exception 'FALHA: anon criou notícia';
  exception when insufficient_privilege then null; end;
end $$;
-- cadastro de ingresso: permitido como aguardando
insert into public.membership_requests (protocol, token_hash, full_name, city, state, region, phone, education, consent_data, consent_privacy, consent_map)
values ('EO-ABCD1234', encode(extensions.digest('segredo123','sha256'),'hex'), 'Maria Teste Silva', 'São Paulo', 'SP', 'Sudeste', '5511999998888', 'bacharel', true, true, true);
-- não pode se auto-aprovar
do $$ begin
  begin insert into public.membership_requests (protocol, token_hash, full_name, city, state, region, phone, education, consent_data, consent_privacy, status)
    values ('EO-ZZZZ9999', repeat('a',64), 'Fulana Aprovada', 'Recife','PE','Nordeste','5581999998888','tecnica',true,true,'aprovada');
    raise exception 'FALHA: anon se aprovou';
  exception when insufficient_privilege then null; end;
end $$;
-- sem consentimento não entra
do $$ begin
  begin insert into public.membership_requests (protocol, token_hash, full_name, city, state, region, phone, education, consent_data, consent_privacy)
    values ('EO-YYYY9999', repeat('a',64), 'Fulana Sem Consent', 'Recife','PE','Nordeste','5581999998888','tecnica',false,true);
    raise exception 'FALHA: aceitou sem consentimento';
  exception when check_violation then null; end;
end $$;
-- não pode ler cadastros
do $$ begin
  begin perform * from public.membership_requests; raise exception 'FALHA: anon leu cadastros';
  exception when insufficient_privilege then null; end;
end $$;
-- oportunidade: só como aguardando
insert into public.opportunities (title, job_type, city, state, phone, whatsapp, contact_public, origin, submitter_contact)
values ('Diária em ótica no centro', 'diaria', 'Campinas', 'SP', '1933334444', '5519999990000', false, 'contratante_direto', 'privado@x.com');
do $$ begin
  begin insert into public.opportunities (title, job_type, city, state, status) values ('Vaga publicada direto','vaga_fixa','Rio','RJ','publicada');
    raise exception 'FALHA: anon publicou vaga';
  exception when insufficient_privilege then null; end;
end $$;
do $$ begin
  assert (select count(*) from public.opportunities) = 0, 'anon não deve ler tabela base de vagas';
  assert (select count(*) from public.public_opportunities) = 0, 'vaga aguardando não aparece';
end $$;
-- status da candidata
do $$ begin
  assert (select status from public.get_membership_status('eo-abcd1234','segredo123')) = 'aguardando', 'status por protocolo';
  assert (select count(*) from public.get_membership_status('EO-ABCD1234','errado')) = 0, 'token errado não retorna';
end $$;
-- storage
insert into storage.objects (bucket_id, name) values ('submissions', 'membros/3f2b8c1e-1111-4222-8333-944455556666.jpg');
do $$ begin
  begin insert into storage.objects (bucket_id, name) values ('submissions', '../hack.php'); raise exception 'FALHA: upload fora do padrão';
  exception when insufficient_privilege then null; end;
  begin insert into storage.objects (bucket_id, name) values ('public-images', 'x/3f2b8c1e-1111-4222-8333-944455556666.jpg'); raise exception 'FALHA: anon enviou imagem pública';
  exception when insufficient_privilege then null; end;
  assert (select count(*) from storage.objects where bucket_id='submissions') = 0, 'anon não lê envios';
end $$;
-- limite antispam
do $$ declare i int; ok boolean; begin
  for i in 1..3 loop ok := public.register_submission(repeat('b',64), 'teste', 3, 60); assert ok, 'dentro do limite'; end loop;
  assert not public.register_submission(repeat('b',64), 'teste', 3, 60), 'deveria bloquear o 4º envio';
end $$;
reset role;

-- ===== RESPONSÁVEL POR OPORTUNIDADES =====
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
do $$ begin
  assert (select count(*) from public.opportunities) = 1, 'oportunidades vê a fila';
  assert (select count(*) from public.membership_requests) = 0, 'oportunidades NÃO vê cadastros';
end $$;
update public.opportunities set status='publicada', published_at=now() where title like 'Diária%';
do $$ begin
  assert (select count(*) from public.public_opportunities) = 1, 'vaga publicada aparece';
  assert (select phone from public.public_opportunities limit 1) is null, 'telefone sem autorização fica oculto';
  assert (select direct_source from public.public_opportunities limit 1), 'origem direta identificada';
end $$;
do $$ begin
  begin update public.profiles set role='admin_geral' where id=auth.uid(); 
    if found then raise exception 'FALHA: alterou o próprio papel'; end if;
  exception when raise_exception then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
end $$;
reset role;

-- ===== RESPONSÁVEL POR NOTÍCIAS =====
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
insert into public.news (slug, title, status, area) values ('rascunho-teste','Rascunho de teste','rascunho','analisar');
do $$ begin
  begin insert into public.news (slug, title, status, area, verified, verification_note) values ('den-1','Denúncia','publicado','denunciar', true, 'documentação conferida');
    raise exception 'FALHA: notícias publicou em denunciar';
  exception when insufficient_privilege then null; end;
  assert (select count(*) from public.membership_requests) = 0, 'notícias não vê cadastros';
end $$;
reset role;

-- ===== MODERADORA =====
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  begin insert into public.news (slug, title, status, area, verified) values ('den-2','Denúncia sem nota','publicado','denunciar', false);
    raise exception 'FALHA: publicou denúncia sem verificação';
  exception when insufficient_privilege or check_violation then null; end;
end $$;
update public.membership_requests set status='aprovada', reviewed_by=auth.uid(), decided_at=now(),
  whatsapp_admin_id=(select id from public.whatsapp_admins where name='Alexandra'),
  invite_link='https://chat.whatsapp.com/EXEMPLO', invite_status='enviado', invite_sent_at=now()
 where protocol='EO-ABCD1234';
do $$ begin
  begin update public.whatsapp_admins set active=false; 
    if found then raise exception 'FALHA: moderadora alterou administradoras'; end if;
  exception when insufficient_privilege then null; end;
  assert (select count(*) from public.audit_log) = 0, 'moderadora não lê o log';
end $$;
reset role;

-- ===== VISITANTE vê aprovação e mapa =====
set role anon; set request.jwt.claim.sub = '';
do $$ begin
  assert (select invite_link from public.get_membership_status('EO-ABCD1234','segredo123')) = 'https://chat.whatsapp.com/EXEMPLO', 'convite liberado';
  assert (select sum(total) from public.public_member_map()) = 1, 'mapa mostra 1 integrante autorizada';
end $$;
reset role;

-- ===== ADMINISTRADORA GERAL =====
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
update public.profiles set role='moderadora' where email='semPapel@teste';
do $$ begin
  assert (select count(*) from public.audit_log where entity='membership_requests') >= 1, 'aprovação registrada no log';
  assert (select count(*) from public.audit_log where entity='profiles') >= 1, 'mudança de papel registrada';
  assert (select count(*) from public.news_revisions) >= 5, 'histórico de notícias';
end $$;
select public.log_action('exportacao', 'membership_requests', '{"formato":"csv"}');
reset role;

-- validade automática
update public.opportunities set expires_on = current_date - 1;
select public.expire_opportunities() as expiradas;
do $$ begin
  assert (select status from public.opportunities limit 1) = 'expirada', 'vaga expirou sem ser apagada';
end $$;
\echo 'TODOS OS TESTES DE RLS PASSARAM'
