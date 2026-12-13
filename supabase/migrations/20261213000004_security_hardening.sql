-- =====================================================================
-- Ajustes de segurança apontados pelo Security Advisor do Supabase
-- =====================================================================

-- 1) search_path fixo na função de gatilho touch_updated_at
alter function public.touch_updated_at() set search_path = public;

-- 2) Funções de gatilho não precisam ser executáveis por ninguém diretamente
--    (o PostgreSQL só checa EXECUTE ao criar o gatilho).
revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on function public.guard_profile_update() from public, anon, authenticated;

-- 3) Funções que só a equipe usa: tirar de anon/public
revoke all on function public.log_action(text, text, jsonb) from public, anon;
grant execute on function public.log_action(text, text, jsonb) to authenticated;
revoke all on function public.current_app_role() from public, anon;
grant execute on function public.current_app_role() to authenticated;

-- 4) As views public_opportunities e public_testimonials continuam
--    "security definer" DE PROPÓSITO: elas expõem só as colunas públicas e
--    só itens publicados/aprovados, sem conceder ao público leitura da tabela
--    original (onde ficam telefone, e-mail e dados de quem enviou).
comment on view public.public_opportunities is
  'Security definer intencional: expõe apenas colunas públicas de oportunidades publicadas e não vencidas; telefone só com contact_public.';
comment on view public.public_testimonials is
  'Security definer intencional: expõe apenas depoimentos aprovados e autorizados, sem contato de quem enviou.';
