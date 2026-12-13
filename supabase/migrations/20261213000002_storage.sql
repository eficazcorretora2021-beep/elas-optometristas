-- =====================================================================
-- Migração 0002: Storage de imagens
--  - public-images: imagens do site (notícias, cursos, fornecedores, depoimentos aprovados)
--  - submissions:   fotos enviadas pelo público (privado; só a equipe vê)
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-images', 'public-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('submissions', 'submissions', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Imagens públicas: qualquer pessoa lê; somente a equipe envia/altera/apaga
create policy "public-images leitura" on storage.objects for select to anon, authenticated
  using (bucket_id = 'public-images');
create policy "public-images equipe insere" on storage.objects for insert to authenticated
  with check (bucket_id = 'public-images' and public.is_staff());
create policy "public-images equipe altera" on storage.objects for update to authenticated
  using (bucket_id = 'public-images' and public.is_staff());
create policy "public-images equipe apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'public-images' and public.is_staff());

-- Envios do público: só inserção, em pastas conhecidas, com nome UUID e extensão de imagem
create policy "submissions envio publico" on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'submissions'
    and (storage.foldername(name))[1] in ('membros', 'depoimentos')
    and name ~ '^(membros|depoimentos)/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$'
  );
create policy "submissions equipe le" on storage.objects for select to authenticated
  using (bucket_id = 'submissions' and public.has_role('moderadora'));
create policy "submissions equipe apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'submissions' and public.has_role('moderadora'));
