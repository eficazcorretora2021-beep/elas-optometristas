# Manual de manutenção, hospedagem e migração

## Serviços utilizados (verificado em 13/12/2026)

| Serviço | Para quê | Plano | Observação |
|---|---|---|---|
| GitHub | Código-fonte | Gratuito (repositório privado) | |
| Supabase | Banco, login e imagens | Free | 500 MB de banco, 1 GB de arquivos. **Projetos gratuitos são pausados após 7 dias sem atividade**; basta reativar no painel do Supabase. Para evitar pausa e ter backups automáticos, considere o plano Pro. |
| Netlify | Hospedagem com HTTPS | Free | Permite uso comercial (diferente do plano Hobby da Vercel, que é só para uso pessoal e não comercial). Limites mensais de créditos; acompanhe em Usage. |

## Variáveis de ambiente (Netlify → Site configuration → Environment variables)
| Nome | Obrigatória | Secreta |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | sim | não |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | sim | não (protegida por RLS) |
| `NEXT_PUBLIC_SITE_URL` | sim | não |
| `RATE_LIMIT_SALT` | sim | sim |
| `SUPABASE_SECRET_KEY` | só para convites por e-mail | **sim** — marque “Contains secret values” |

## Configuração do Supabase (Authentication)
1. **Sign In / Providers → Email**: desative “Allow new users to sign up” (ninguém cria conta sozinha; só por convite).
2. **URL Configuration**: Site URL = endereço público; Redirect URLs = `https://SEU-SITE/admin/auth/confirm`.
3. **Email Templates** (para que convites e recuperação funcionem em qualquer navegador), troque o link por:
   - Reset password: `{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/admin/conta`
   - Invite user: `{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/admin/conta`
4. **Multi-Factor**: TOTP habilitado (padrão).
5. O e-mail padrão do Supabase tem limite baixo de envios por hora. Para volume maior, configure um SMTP próprio (Authentication → SMTP).

## Criar a primeira administradora geral
1. Supabase → Authentication → Users → **Add user** (e-mail + senha, marque “Auto confirm”).
2. Supabase → SQL Editor:
   ```sql
   update public.profiles set role = 'admin_geral', full_name = 'Seu Nome' where email = 'seu@email.com';
   ```
3. Entre em `/admin`. As demais pessoas podem ser convidadas pelo painel.

## Atualizar o banco (novas migrações)
Crie um arquivo novo em `supabase/migrations/AAAAMMDDHHMMSS_descricao.sql`, teste com `npm run test:db` e aplique no SQL Editor (ou `supabase db push`). Nunca edite migrações já aplicadas.

## Backup
- Painel → **Exportar e backup → Backup completo (JSON)**, semanalmente.
- Backup completo do banco (estrutura + dados), com a connection string do Supabase (Settings → Database):
  `pg_dump "postgresql://..." --no-owner --no-privileges -n public -f backup.sql`
- Imagens: Supabase → Storage → baixar os buckets `public-images` e `submissions`.

## Rotina sugerida
- Semanal: backup JSON; conferir Solicitações LGPD e Relatos.
- Mensal: revisar Equipe do painel (remover acessos que não são mais necessários); revisar uso na Netlify e no Supabase.
- Se o site mostrar “O banco de dados ainda não foi conectado”, confira as variáveis na Netlify.
- Se aparecer erro de conexão: verifique se o projeto Supabase foi pausado por inatividade e clique em “Restore”.

## Migração futura
- **Outra hospedagem** (Cloudflare, Render, VPS, Vercel Pro): o projeto é Next.js padrão. Basta configurar as mesmas variáveis de ambiente e o comando `npm run build`.
- **Outro PostgreSQL**: as migrações SQL são padrão; o que depende do Supabase é `auth` (login) e `storage` (imagens). Para sair do Supabase, faça `pg_dump` do schema `public`, migre os arquivos do Storage e troque o login por outro provedor.
- **Domínio próprio** (ex.: elasoptometristas.com.br): registre no Registro.br e aponte o DNS para a Netlify (Domain management → Add domain). Atualize `NEXT_PUBLIC_SITE_URL` e a Site URL do Supabase.

## Google Search Console e análise de acesso
1. Search Console → Adicionar propriedade (prefixo de URL) → método “Tag HTML” → copie só o valor `content`.
2. Painel → Configurações → Google → cole o código e salve. Volte ao Search Console e clique em Verificar.
3. Envie o sitemap: `https://SEU-SITE/sitemap.xml`.
4. Análise de acesso: a Netlify oferece Analytics no painel do site (pode ser pago). Alternativa gratuita: Google Analytics (exige aviso de cookies).
