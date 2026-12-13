# ELAS OPTOMETRISTAS

**Uma visão. Muitas mulheres. Uma profissão mais forte.**
Plataforma da Rede Nacional de Mulheres Optometristas.

## O que tem

- **Site público** (sem cadastro): página inicial com os 3 destaques nacionais (Vamos analisar, Vamos denunciar, Vamos conhecer esse assunto), notícias com fonte, mural nacional de oportunidades com filtros, cursos, fornecedores (com selo de patrocinado), histórias aprovadas, mapa nacional em mosaico, agenda, contato, LGPD, QR Codes.
- **Formulários públicos** com proteção contra spam: ingresso na comunidade (com foto pela câmera ou galeria e consentimentos separados), envio de vaga, história, relato, contato/sugestão, solicitação LGPD, newsletter.
- **Painel administrativo** (`/admin`) protegido por login, recuperação de senha e verificação em duas etapas, com 4 funções: administradora geral, moderadora, responsável por oportunidades, responsável por notícias.
- **Banco Supabase/PostgreSQL** com RLS em todas as tabelas, armazenamento de imagens (público e privado), histórico de ações e de versões das notícias.

## Tecnologia

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · Cloudflare Workers (OpenNext).

Site: https://elas-optometristas.eficaz.workers.dev

## Rodar localmente

```bash
cp .env.example .env.local   # preencha com os dados do seu projeto Supabase
npm install
npm run dev                   # http://localhost:3000
```

## Banco de dados

As migrações estão em `supabase/migrations/` e devem ser aplicadas em ordem (SQL Editor do Supabase ou `supabase db push`).
Os testes de segurança: `npm run test:db` (precisa de um PostgreSQL local; veja `supabase/tests/run.sh`).

## Documentação

- [Arquitetura e banco de dados](docs/ARQUITETURA.md)
- [Manual de uso do site (passo a passo, com imagens)](docs/MANUAL-DE-USO-DO-SITE.md)
- [Manual de administração](docs/MANUAL-ADMINISTRACAO.md)
- [Manual de manutenção, hospedagem e migração](docs/MANUAL-MANUTENCAO.md)
- [Relatório de testes](docs/RELATORIO-TESTES.md)
