# Infraestrutura

Definições fechadas com o usuário em 2026-12-16. Em 2026-12-16, **nada disto foi aplicado ainda** no servidor nem no DNS.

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
  - os containers têm `mem_limit`, para um vazamento do app não derrubar os outros serviços;
  - o Postgres é enxuto (`shared_buffers` ~64 MB, `max_connections` ~20), e o Node roda com `--max-old-space-size`.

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
- **Deploy automático a cada push na `main` que passar no CI:** o GitHub Actions entra no servidor por SSH e roda `docker compose pull && docker compose up -d`.
  - Ele usa um usuário `deploy`, cuja chave só consegue rodar o script de deploy (`command=` + `restrict` no `authorized_keys`). Se o segredo vazar, o máximo que alguém faz é refazer o deploy do app.
  - O endereço do servidor e a chave privada ficam só nos Secrets do GitHub, nunca no repo.
- Não haverá ambiente de homologação.

## DNS (Cloudflare)

- Registros A de `tedsplit.app` e `www` **sem proxy da Cloudflare** (nuvem cinza).
  Assim o Caddy recebe o IP real de quem acessa, que o Better Auth usa para limitar as tentativas de login.
  Com proxy, seria preciso configurar o Caddy para confiar nas faixas de IP da Cloudflare. Dá para ligar o proxy depois.
- Se um dia o proxy for ligado, o SSL/TLS da zona tem de estar em Full (strict): o modo Flexible causa loop de redirecionamento com o Caddy.
- Registros SPF e DKIM do Resend num subdomínio de `tedsplit.app`.

## E-mail

- **Resend**, para verificação do endereço e "esqueci a senha".
- Descartados:
  - o serviço de e-mail do provedor da VM: o Azure Communication Services Email não aceita clientes novos desde 2026-10-23 e será desligado em 2028-09-30;
  - servidor de e-mail próprio: o provedor bloqueia a porta 25 de saída, e e-mail de IP de nuvem costuma cair no spam;
  - Cloudflare Email Service: o envio ainda está em beta e exige o plano pago dos Workers.

## Login com Google

O usuário cria as credenciais no Google Cloud Console:

- tela de consentimento externa, com os escopos `openid`, `email` e `profile`;
- client OAuth do tipo "Aplicativo da Web", com estes redirects:
  - `https://tedsplit.app/api/auth/callback/google`
  - `http://localhost:3000/api/auth/callback/google`

Como os escopos são só os básicos, a tela de consentimento pode ser publicada em produção sem a verificação de escopos.
No modo Teste, só entram até 100 usuários cadastrados à mão.

## Backup e monitoramento

- `pg_dump -Fc` diário do banco, com retenção de 14 dias no servidor.
- Cópia diária do dump para o **Cloudflare R2**, que é grátis até 10 GB.
- Monitor externo grátis (ex.: UptimeRobot) em `https://tedsplit.app/api/health`, com alerta por e-mail.
- Os erros da aplicação ficam só nos logs no começo. O Sentry entra se fizer falta.

## Segredos

Nenhum segredo entra no repo. Só os nomes e os lugares ficam aqui.

| Segredo | Onde fica |
|---|---|
| Client secret do Google, senha do Postgres, segredo do Better Auth, API key do Resend, chave privada VAPID dos avisos | `/opt/tedsplit/.env` no servidor (permissão 600) e `.env.local` na máquina de desenvolvimento |
| Endereço do servidor e chave SSH privada do usuário `deploy` | Secrets do GitHub |
| Token do R2 | Só no servidor, para o script de backup |
