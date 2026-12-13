# Manual de manutenção, hospedagem e migração

## Serviços utilizados (verificado em 13/12/2026)

| Serviço | Para quê | Plano | Observação |
|---|---|---|---|
| GitHub | Código-fonte | Gratuito | Repositório `eficazcorretora2021-beep/elas-optometristas`. Cada envio para `main` publica o site automaticamente. |
| Supabase | Banco, login e imagens | Free | 500 MB de banco, 1 GB de arquivos. **Projetos gratuitos são pausados após 7 dias sem atividade**; basta reativar no painel do Supabase. Para evitar pausa e ter backups automáticos, considere o plano Pro. |
| Cloudflare Workers | Hospedagem com HTTPS | Free | Permite uso comercial. Limites: 100 mil acessos às páginas por dia, 10 ms de CPU por acesso, D1 (cache das páginas) com 100 mil gravações/dia. Se aparecer o **erro 1102** (limite de CPU), assine o Workers Paid (US$ 5/mês) em Workers & Pages → Plans. |

## Endereços atuais
- Site: https://elas-optometristas.eficaz.workers.dev
- Painel: https://elas-optometristas.eficaz.workers.dev/admin
- Supabase: projeto `elas-optometristas` (ref `ombgcfixoiakyvxbjdbx`, região São Paulo), organização “Elas Optometristas”.
- Cloudflare: Worker `elas-optometristas`, banco D1 de cache `elas-optometristas-cache` (tabela `isr_cache`; o KV antigo não é mais usado).

## Como a publicação funciona (Cloudflare Workers Builds)
- O Worker está ligado ao GitHub. Build: `npm run build` (roda o OpenNext, que roda o `next build`). Deploy: `npx wrangler deploy` (usa `wrangler.jsonc`).
- Para publicar uma mudança basta enviar para a branch `main`. Acompanhe em Cloudflare → Workers & Pages → elas-optometristas → Deployments. Para voltar a uma versão anterior: Deployments → versão → **Rollback**.
- As páginas públicas ficam em cache por até **5 minutos** (para gastar pouca CPU). Uma notícia ou vaga aprovada no painel pode levar até 5 minutos para aparecer.
- A Netlify foi abandonada (gastava créditos a cada publicação). O `netlify.toml` tem `ignore = "exit 0"` para não publicar nada lá; o projeto antigo pode ser apagado na Netlify.

## Variáveis
| Nome | Onde fica | Secreta |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | arquivo `.env.production` no GitHub | não |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env.production` | não (protegida por RLS) |
| `NEXT_PUBLIC_SITE_URL` | `.env.production` | não |
| `RATE_LIMIT_SALT` | Cloudflare → Worker → Settings → Variables and Secrets (tipo **Secret**) | sim. Opcional; sem ela usa um valor padrão. |
| `SUPABASE_SECRET_KEY` | idem, tipo **Secret** | **sim**. Só para convidar pessoas por e-mail pelo painel. |

Nunca coloque chave secreta no `.env.production`, no código ou em mensagens.

## Configuração do Supabase (Authentication)
1. **Sign In / Providers → Email**: desative “Allow new users to sign up” (ninguém cria conta sozinha; só por convite).
2. **URL Configuration**: Site URL = `https://elas-optometristas.eficaz.workers.dev`; Redirect URLs = `https://elas-optometristas.eficaz.workers.dev/**` (já configurado).
3. **Email Templates** (opcional, para que a recuperação de senha funcione mesmo abrindo o e-mail em outro navegador), troque o link por:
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
- Mensal: revisar Equipe do painel (remover acessos que não são mais necessários); revisar uso na Cloudflare (Metrics) e no Supabase.
- Se o site mostrar “O banco de dados ainda não foi conectado”, confira o arquivo `.env.production`.
- Erro 1102 na Cloudflare = limite de CPU do plano gratuito; veja a tabela acima.
- Se aparecer erro de conexão: verifique se o projeto Supabase foi pausado por inatividade e clique em “Restore”.

## Migração futura
- **Outra hospedagem** (Render, VPS, Vercel Pro, Netlify): o projeto é Next.js padrão. Use `npm run build:next` (o `npm run build` é específico da Cloudflare) e as mesmas variáveis.
- **Outro PostgreSQL**: as migrações SQL são padrão; o que depende do Supabase é `auth` (login) e `storage` (imagens). Para sair do Supabase, faça `pg_dump` do schema `public`, migre os arquivos do Storage e troque o login por outro provedor.
- **Domínio próprio** (ex.: elasoptometristas.com.br): registre no Registro.br e adicione-o na Cloudflare (Worker → Settings → Domains & Routes → Add → Custom domain). Atualize `NEXT_PUBLIC_SITE_URL` e a Site URL do Supabase.

## Google Search Console e análise de acesso
1. Search Console → Adicionar propriedade (prefixo de URL) → método “Tag HTML” → copie só o valor `content`.
2. Painel → Configurações → Google → cole o código e salve. Volte ao Search Console e clique em Verificar.
3. Envie o sitemap: `https://SEU-SITE/sitemap.xml`.
4. Análise de acesso: a Cloudflare oferece Web Analytics gratuito e sem cookies (Analytics & Logs → Web Analytics). Alternativa gratuita: Google Analytics (exige aviso de cookies).
