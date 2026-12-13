# Relatório de testes — 13/12/2026

Endereço testado: https://elas-optometristas.eficaz.workers.dev (Cloudflare Workers + Supabase `ombgcfixoiakyvxbjdbx`).

## 1. Banco de dados e segurança (automático)
`npm run test:db` em PostgreSQL 16 local com as 4 migrações: **todos passaram**.
Cobertura: visitante não cria notícia nem se autoaprova; não lê cadastros; consentimento obrigatório; vaga pública entra como “aguardando” e esconde telefone sem autorização; consulta de protocolo com código certo e errado; regras de upload (pasta e nome); limite antispam; isolamento das 4 funções; ninguém altera o próprio papel; responsável por notícias não publica em “Vamos denunciar”; “Vamos denunciar” exige verificação; moderadora não edita administradoras do WhatsApp; mapa só com totais; histórico e versões de notícia; vencimento automático de vagas.

Security Advisor do Supabase: avisos corrigidos na migração 004. As duas views públicas continuam “security definer” de propósito (mostram só colunas públicas).

## 2. Site publicado (navegador real)
| Teste | Resultado |
|---|---|
| 23 páginas públicas, sitemap, robots, imagem de compartilhamento | 200 OK |
| Notícia inexistente | 404 |
| `/admin` sem login | redireciona para `/admin/login` |
| Notícias reais do banco, com fonte | OK |
| Filtro de notícias por destaque (`?area=analisar`) | OK |
| Envio de vaga sem cadastro | OK, gravada como “aguardando” |
| Pedido de ingresso com foto | OK: protocolo + código exibidos, foto gravada no armazenamento privado |
| Consulta de protocolo (código certo / errado) | OK / “não encontrado” |
| Leitura direta da API com a chave pública: cadastros, histórico | bloqueado (401) |
| Leitura direta: vagas, perfis, mensagens, administradoras | lista vazia (RLS) |
| Foto do cadastro por link público ou sem login | bloqueado |
| Visual em computador (1024, 1280, 1440 px) e celular (iPhone 13) | OK |

## 3. Problemas encontrados e corrigidos durante os testes
1. CSS do Tailwind não era gerado (faltava o loader do Turbopack): site sem cores/layout. Corrigido.
2. Menu de topo cortado entre 1024 e 1280 px. Corrigido (menu completo a partir de 1280 px).
3. Antirrobô bloqueava o 2º envio do mesmo formulário e dependia do relógio do aparelho. Corrigido (tempo medido no navegador).
4. Deploy da Cloudflare falhava com os comandos padrão. Corrigido (`npm run build` + `npx wrangler deploy`).

## 4. Pendentes (dependem de login da administradora)
- Login, verificação em duas etapas e recuperação de senha.
- Aprovar/recusar o cadastro de teste (mensagem de recusa padrão), gerar convite de WhatsApp.
- Publicar a vaga de teste, criar notícia, curso, fornecedor; moderar história.
- Exportar CSV e backup JSON.
Os registros marcados **[TESTE]** devem ser apagados depois.
