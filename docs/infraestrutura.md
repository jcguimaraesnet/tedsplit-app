# Infraestrutura

Definições fechadas com o usuário em 2026-12-16 e **aplicadas em 2026-12-17**: o app está no ar em `https://tedsplit.app`.
Ainda dependem do usuário: as credenciais do Google, a cópia do backup para o R2 e o monitor externo (ver "Pendências").

Este arquivo tem só o que o app precisa saber, sem endereços, usuários pessoais, nomes de recursos ou segredos, porque o repo é público.
Os detalhes do servidor ficam nas anotações privadas de infraestrutura do usuário, fora deste repo.

## Onde o app roda

- Domínio `tedsplit.app`. Todo domínio `.app` exige HTTPS nos navegadores (HSTS preload).
- Uma VM Linux (amd64) com Docker Compose, **compartilhada com outros serviços**.
- Um proxy reverso (Caddy) no host cuida do HTTPS e encaminha:
  - `tedsplit.app` → `127.0.0.1:3100`;
  - `www.tedsplit.app` → redireciona para `tedsplit.app`.
- A porta 3000 do host já está em uso por outro serviço. Por isso o app escuta na **3100**, e só em `127.0.0.1`.
- **Memória:** sobram só **~0,3–0,5 GiB** para o app inteiro (web + Postgres). Por isso:
  - a imagem é construída no CI, nunca no servidor;
  - os containers têm `mem_limit` (web 256 MB, Postgres 192 MB), para um vazamento do app não derrubar os outros serviços. Em repouso, os dois juntos usam ~100 MB;
  - o Postgres é enxuto (`shared_buffers` 64 MB, `max_connections` 20), e o Node roda com `--max-old-space-size=160`.

## Stack no servidor

Projeto Compose em `/opt/tedsplit`, com três serviços:

| Serviço | O que faz |
|---|---|
| `web` | Next.js com `output: "standalone"`, publicado só em `127.0.0.1:3100` |
| `migrate` | Roda uma vez antes do `web` e aplica as migrations com o migrator do `drizzle-orm` |
| `postgres` | Postgres 18 (alpine), dedicado e sem porta publicada |

- No Postgres 18, o volume monta em `/var/lib/postgresql`, e não mais em `/var/lib/postgresql/data`.
- Rotação de logs no compose.
- O mesmo `compose.yaml` sobe localmente para conferir antes de um push (ver `docs/stack.md`).

## Build e deploy

- Repo **público** no GitHub, e imagem **pública** no GHCR: o servidor não precisa de token para baixar.
- Imagem `linux/amd64`, com as tags `<sha do commit>` e `latest`. Voltar uma versão é fazer o deploy de um commit anterior.
- CI no GitHub Actions: lint, tipos, testes, build da imagem e Playwright contra essa mesma imagem.
- **Deploy automático a cada push na `main` que passar no CI** (`.github/workflows/ci.yml`, ligado pela variável `DEPLOY_ENABLED` do repo): o GitHub Actions entra no servidor por SSH como `deploy` e passa o sha do commit, com `--secrets`.
  - O job de deploy usa o ambiente `production` do GitHub, que só a `main` pode usar, e manda pela entrada do SSH os segredos do app que estão nele (ver "Segredos"), um `NOME=valor` por linha. O job não usa nenhuma action de terceiros.
  - A chave do `deploy` tem `restrict` e um `command=` fixo (`deploy/ssh-command.sh`), que só chama `sudo /opt/tedsplit/deploy.sh <sha> [--secrets]` (`deploy/deploy.sh`).
  - O script aceita só um sha de 40 caracteres ou `latest`. Com `--secrets`, aceita só os cinco nomes da tabela de segredos, com valores sem espaço, aspas ou `$`, e reescreve `/opt/tedsplit/secrets.env` (600). Depois roda `docker compose pull` e `up -d` com essa imagem.
  - O `deploy` não está no grupo `docker` e não lê o `.env`: o sudo libera só esse script. Se a chave vazar, alguém consegue refazer o deploy de uma imagem já publicada e trocar os segredos do app por outros. Como a chave fica no mesmo GitHub que os segredos, quem conseguir uma consegue os outros.
  - O endereço do servidor, a chave privada e a chave pública do servidor (`DEPLOY_HOST`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`) também ficam só no ambiente `production`, nunca no repo. Assim, um workflow de outra branch não consegue usar a chave.
  - Depois do deploy, o CI confere `https://tedsplit.app/api/health`.
  - `gh workflow run ci.yml --ref main` roda o CI inteiro de novo e faz o deploy, por exemplo depois de mudar um segredo.
  - O deploy não atualiza `compose.yaml`, `deploy.sh` nem `ssh-command.sh` no servidor. Quando eles mudam no repo, são instalados à mão, com OK do usuário.
- Não haverá ambiente de homologação.

## DNS (Cloudflare)

- Registros A de `tedsplit.app` e `www` **sem proxy da Cloudflare** (nuvem cinza), criados em 2026-12-17.
  Assim o Caddy recebe o IP real de quem acessa, que o Better Auth usa para limitar as tentativas de login.
  Com proxy, seria preciso configurar o Caddy para confiar nas faixas de IP da Cloudflare. Dá para ligar o proxy depois.
- Se um dia o proxy for ligado, o SSL/TLS da zona tem de estar em Full (strict): o modo Flexible causa loop de redirecionamento com o Caddy.
- Registros do Resend, criados em 2026-12-17 pelo "Auto configure" do Resend: TXT de DKIM em `resend._domainkey` e `send` apontando para o Resend, que cuida do MX e do SPF de retorno. O domínio raiz não tem MX, porque o app só envia e-mail.

## E-mail

- **Contato:** `contato@tedsplit.app`, citado nas páginas de privacidade e de termos e no `VAPID_SUBJECT`. As mensagens são encaminhadas para o e-mail do usuário pelo Email Routing da Cloudflare, que põe registros MX e SPF no domínio raiz.
- **Resend**, para verificação do endereço e "esqueci a senha". Configurado em 2026-12-17: domínio `tedsplit.app`, região do Brasil, chave no ambiente `production` do GitHub, remetente `Ted Split <nao-responda@tedsplit.app>` (`EMAIL_FROM`, no `.env` do servidor).
- Descartados:
  - o serviço de e-mail do provedor da VM: o Azure Communication Services Email não aceita clientes novos desde 2026-10-23 e será desligado em 2028-09-30;
  - servidor de e-mail próprio: o provedor bloqueia a porta 25 de saída, e e-mail de IP de nuvem costuma cair no spam;
  - Cloudflare Email Service: o envio ainda está em beta e exige o plano pago dos Workers.

## Login com Google

O usuário cria as credenciais no Google Cloud Console:

- tela de consentimento externa, com os escopos `openid`, `email` e `profile`;
- client OAuth do tipo "Aplicativo da Web", com estes redirects:
  - `https://tedsplit.app/api/auth/callback/google`
  - `http://localhost:3210/api/auth/callback/google` (o servidor de desenvolvimento deste Mac roda na 3210)

Como os escopos são só os básicos, a tela de consentimento pode ser publicada em produção sem a verificação de escopos.
No modo Teste, só entram até 100 usuários cadastrados à mão.

## Backup e monitoramento

- `pg_dump -Fc` diário do banco às 03:15 UTC (`deploy/backup.sh`, pelo cron do root), com retenção de 14 dias em `/opt/tedsplit/backups`. No ar desde 2026-12-17.
- Cópia diária do dump para o **Cloudflare R2**, que é grátis até 10 GB. **Pendente:** precisa de um bucket e de um token próprio do R2.
- Monitor externo grátis (ex.: UptimeRobot) em `https://tedsplit.app/api/health`, com alerta por e-mail. **Pendente:** precisa da conta do usuário.
- Os erros da aplicação ficam só nos logs no começo. O Sentry entra se fizer falta.

## Segredos

Nenhum segredo entra no repo. Só os nomes e os lugares ficam aqui.

| Segredo | Onde fica |
|---|---|
| `RESEND_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY` | Ambiente `production` do GitHub, desde 2026-12-17. A cada deploy, o `deploy.sh` reescreve `/opt/tedsplit/secrets.env` com eles, e o `compose.yaml` lê esse arquivo depois do `.env` |
| Senha do Postgres e segredo do Better Auth | Só em `/opt/tedsplit/.env` no servidor (600). Se o segredo do Better Auth se perder, todo mundo só precisa entrar de novo. A senha do Postgres está presa ao volume do banco |
| Endereço do servidor e chaves SSH do deploy | Ambiente `production` do GitHub. O repo não tem segredos próprios |
| Token do R2 | Só no servidor, para o script de backup |
| Desenvolvimento | `.env.local` de cada máquina, com valores gerados nela. Para testar envio real de e-mail, uma chave do Resend só de desenvolvimento, revogada depois. Sem ela, o e-mail aparece inteiro no terminal |

Para mudar um segredo do ambiente `production`:

1. `gh secret set NOME --env production`, que pede o valor sem mostrar.
2. `gh workflow run ci.yml --ref main`, que faz o deploy com o valor novo.

Tirar um segredo do ambiente (`gh secret delete NOME --env production`) desliga a função no deploy seguinte: sem o Google, o botão some; sem o Resend, os e-mails param.
O GitHub não devolve o valor de um segredo. Para ter o valor de novo, gere outro no serviço. As chaves VAPID são a exceção: trocá-las obriga todo mundo a ativar os avisos de novo, e por isso elas ficam no GitHub.

## Pendências (dependem do usuário)

- **Login com Google:** criar o client OAuth (ver "Login com Google") e pôr `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no ambiente `production` do GitHub (ver "Segredos"). Sem eles, o botão do Google não aparece.
- **Backup fora do servidor:** bucket e token do Cloudflare R2. Quando entrar, a página `/privacy` precisa citar o R2 entre os serviços.
- **E-mail de contato:** ativar o Email Routing da Cloudflare em `tedsplit.app`, com `contato@tedsplit.app` encaminhado para o e-mail do usuário, que confirma o encaminhamento pelo link que a Cloudflare manda.
- **Monitor externo:** conta no UptimeRobot (ou parecido) apontando para `/api/health`.
- Depois de mudar o `.env` do servidor, recriar o `web` (`docker compose up -d` em `/opt/tedsplit`).
