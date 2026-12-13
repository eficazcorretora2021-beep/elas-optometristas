# Arquitetura

```
Navegador ──HTTPS──> Cloudflare Workers (Next.js via OpenNext: páginas + ações de servidor + proxy)
                          │  cache das páginas públicas no KV (5 min)
                          │  chave publicável (RLS aplicado)
                          ▼
                     Supabase: PostgreSQL + Auth + Storage
```

- A chave **publicável** fica no navegador e no servidor; ela só consegue o que as regras RLS permitem.
- A chave **secreta** (opcional) fica apenas como Secret no Worker da Cloudflare e é usada só para convidar pessoas para o painel.
- Nenhum dado é guardado apenas em `localStorage`.

## Pastas

| Pasta | Conteúdo |
|---|---|
| `src/app/(site)` | Páginas públicas |
| `src/app/admin` | Login, recuperação de senha, MFA e painel (`(painel)`) |
| `src/app/actions/public.ts` | Envio dos formulários públicos (validação com zod, antispam, upload de foto) |
| `src/app/admin/actions.ts` | Ações do painel (cada uma verifica a função da usuária; o banco verifica de novo) |
| `src/lib/entities.ts` | Definição dos cadastros genéricos do painel (notícias, vagas, cursos, fornecedores, agenda) |
| `src/proxy.ts` | Renova a sessão e bloqueia `/admin` para quem não está logada |
| `supabase/migrations` | Estrutura do banco, Storage e dados iniciais |
| `supabase/tests` | Testes automatizados de segurança do banco |
| `public/imagens` | Ilustrações originais (SVG) |

## Tabelas

| Tabela | Uso | Quem lê | Quem escreve |
|---|---|---|---|
| `profiles` | Equipe do painel e função | a própria pessoa; adm. geral | adm. geral (função) |
| `site_settings` | Institucional, redes, áreas ativas, SEO | público | adm. geral |
| `news` (+ `news_revisions`) | Notícias e os 3 destaques; histórico de versões | público (publicadas) | notícias; moderadora só em “denunciar” |
| `reports` | Relatos para “Vamos denunciar” | moderadora | público envia |
| `opportunities` | Mural de vagas (visão pública `public_opportunities`) | público via visão | público envia “aguardando”; oportunidades aprova |
| `courses`, `suppliers`, `events` | Catálogos | público (publicados) | notícias |
| `testimonials` (visão `public_testimonials`) | Histórias | público via visão (aprovadas) | público envia; moderadora aprova |
| `whatsapp_admins` | Administradoras do WhatsApp (não são logins) | equipe | adm. geral |
| `membership_requests` | Solicitações de ingresso | moderadora | público envia; moderadora decide |
| `contact_messages`, `privacy_requests`, `newsletter_subscribers` | Contato/sugestões, LGPD, newsletter | moderadora / adm. geral | público envia |
| `audit_log` | Histórico de ações (gatilhos automáticos) | adm. geral | só o banco |
| `submission_log` | Limite de envios por IP (hash) | ninguém | só a função `register_submission` |

### Regras importantes no próprio banco
- Visitante nunca lê cadastros, relatos, mensagens ou dados de quem enviou vagas.
- Envio público sempre entra como “aguardando”; ninguém se autoaprova.
- Telefone de vaga/depoimento só aparece com autorização (`contact_public`, `phone_public`).
- Publicar em **VAMOS DENUNCIAR** exige `verified = true` e nota de verificação, e só moderadora/adm. geral.
- Vagas vencidas somem do mural automaticamente (`expires_on`) e viram “expirada” sem apagar histórico.
- Uma pessoa não pode alterar a própria função.
- Consulta de situação da candidata: função `get_membership_status(protocolo, código)`; o código é guardado só como hash SHA-256.
- Mapa: função `public_member_map()` devolve apenas contagens por cidade/estado de quem autorizou.

### Storage
- `public-images` (público): imagens do site. Só a equipe envia.
- `submissions` (privado): fotos enviadas pelo público. Só a moderação vê (links temporários de 10 min). Fotos de histórias aprovadas com autorização são copiadas para `public-images`.
