# Manual de administração

Endereço do painel: **`/admin`** (ex.: `https://SEU-SITE/admin`).

## 1. Entrar
1. Acesse `/admin` e informe e-mail e senha.
2. Esqueceu a senha? Clique em **Esqueci minha senha**; o link chega por e-mail.
3. Recomendado: em **Minha conta e segurança**, ative a **verificação em duas etapas** (Google Authenticator, Microsoft Authenticator ou Authy).

## 2. Funções
| Função | Acessa |
|---|---|
| Administradora geral | Tudo, inclusive equipe, configurações, exportação, histórico e LGPD |
| Moderadora | Cadastros, depoimentos, relatos (denúncias), mensagens; pode publicar em “Vamos denunciar” |
| Responsável por oportunidades | Mural de vagas |
| Responsável por notícias | Notícias e destaques, cursos, fornecedores, agenda |

Para dar acesso a alguém: crie a pessoa no Supabase (Authentication → Users → Add user, marque Auto Confirm) e escolha a função dela em **Equipe do painel**. O botão de convite por e-mail só funciona depois de cadastrar a chave secreta na Cloudflare. Para retirar acesso, mude a função para “Sem acesso” ou desmarque “Ativa”.

## 3. Cadastros para o WhatsApp
1. **Cadastros** mostra as solicitações. Clique no nome.
2. Escolha **Aprovar**, **Recusar**, **Pedir informações** ou **Voltar para análise**.
3. Ao aprovar, escolha a **administradora responsável** e, se quiser, cole o **link de convite** do grupo.
4. Clique em **Enviar convite pelo WhatsApp**: abre o WhatsApp com a mensagem pronta para a integrante.
5. Registre o **status do convite** (enviado, aceito, não aceito, expirado).
6. A candidata acompanha tudo em `/comunidade/status` com protocolo e código. Se recusada, ela vê a mensagem padrão de recusa.

> A entrada no grupo é sempre por convite individual e depende da aceitação da pessoa.

## 4. Três destaques nacionais da página inicial
Em **Notícias e destaques → Nova notícia**, escolha o campo **Destaque na página inicial** (Vamos analisar / Vamos denunciar / Vamos conhecer esse assunto) e o status **Publicado**. A notícia publicada mais recente de cada área aparece no topo da página inicial. Preencha sempre **Fonte (nome)** e **Fonte (link oficial)**.

**Vamos denunciar:** só a moderação publica, e o sistema exige marcar “Informação verificada” e escrever a nota de verificação com a documentação analisada. Os relatos recebidos ficam em **Relatos (denúncias)** e nunca são publicados automaticamente.

Cada notícia guarda o **histórico de atualizações** (aparece no fim da página de edição).

## 5. Oportunidades
- Vagas enviadas pelo público chegam como **Aguardando aprovação**. Mude para **Publicada** na lista.
- Marque **Telefone/WhatsApp autorizado para divulgação** só quando houver autorização: sem isso o botão de WhatsApp não aparece.
- **Origem = Contratante direto** mostra o selo verde; as demais mostram “Compartilhada”.
- A vaga sai do mural automaticamente após a **Validade** e fica como histórico. Use **Preenchida** ou **Cancelada** quando for o caso.

## 6. Cursos, fornecedores e agenda
Cadastre e publique pelo menu. Em fornecedores, marque **Conteúdo patrocinado** quando houver apoio comercial: o selo aparece no site.

## 7. Depoimentos
Chegam como “Aguardando”. Leia e clique em **Aprovar e publicar** ou **Recusar**. A foto só é publicada se a autora autorizou.

## 8. Imagens
Em **Imagens**, envie arquivos JPG, PNG ou WEBP (até 5 MB) e copie o link para usar nos cadastros. Há também ilustrações originais da rede prontas para uso. Use apenas imagens próprias ou com autorização.

## 9. Configurações
Informações institucionais, e-mails, Instagram e redes sociais, áreas com ativação gradual (banco de talentos, biblioteca, enquetes etc.) e código do Google Search Console.

## 10. Exportar, backup e histórico
- **Exportar e backup**: planilhas CSV e backup completo em JSON (recomendado semanalmente). Toda exportação fica registrada.
- **Histórico de ações**: quem fez o quê e quando.

## 11. LGPD
Solicitações chegam em **Solicitações LGPD**. Prazo recomendado: até 15 dias. Confirme a identidade antes de atender. Para excluir um cadastro, abra-o em **Cadastros** e use **Excluir cadastro e foto**.

## 12. Resposta a incidentes (resumo)
1. **Conter**: troque senhas, desative contas suspeitas em Equipe, e se necessário gere novas chaves no Supabase (Settings → API Keys) e atualize na Cloudflare (Worker → Settings → Variables and Secrets) e no `.env.production`.
2. **Avaliar**: consulte o Histórico de ações e os logs do Supabase.
3. **Comunicar**: se houver risco relevante às titulares, comunique as pessoas afetadas e a ANPD.
4. **Registrar**: documente data, causa, dados afetados e medidas tomadas.
