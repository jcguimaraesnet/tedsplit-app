# Stack

Definições fechadas com o usuário em 2026-12-16, antes de existir código neste repo.
A infraestrutura (onde o app roda, build, deploy, DNS, backup e segredos) está em `docs/infraestrutura.md`.

## Caso piloto

- Grupos de qualquer tipo (viagem, evento, festa). O piloto é um réveillon.
- O celular é o acesso principal.
- O escopo das funcionalidades está em `docs/funcionalidades.md`.

## Stack

| Tema | Definição |
|---|---|
| Framework | Next.js (App Router) + TypeScript, na última versão estável. Server Actions nas mutações; Route Handlers só em `/api/auth/*`, `/api/health` e `/api/mcp` |
| Banco | Postgres 18 (imagem alpine), dedicado e em container |
| ORM | Drizzle. Migrations em SQL, geradas pelo `drizzle-kit` e versionadas no repo. No deploy, um serviço `migrate` as aplica com o migrator do `drizzle-orm` (o `drizzle-kit` não entra na imagem standalone) |
| Login | Better Auth com **Google e com e-mail e senha**, os dois em produção. Sessões no Postgres. Contas com o mesmo e-mail verificado se vinculam. O login dura **90 dias sem uso** e recomeça a cada abertura do app (`src/lib/session-lifetime.ts`): o Better Auth renova a sessão no banco, e o `src/proxy.ts` renova o cookie, porque uma página não consegue. Decidido pelo usuário em 2026-12-26; antes, o login caía 7 dias depois de entrar, mesmo com uso diário |
| Membros | Todo membro tem conta. **Não há membros só com nome** (recusado pelo usuário) |
| E-mail | **Resend**, para verificação do endereço e "esqueci a senha". As alternativas descartadas estão em `docs/infraestrutura.md` |
| Interface | Tailwind + shadcn/ui, pensado primeiro para o celular e instalável como PWA |
| Avisos no celular | **Web Push**, o padrão dos navegadores: service worker do PWA, chaves VAPID e a biblioteca `web-push`, com as inscrições dos aparelhos no Postgres. Os servidores de push do Google, da Apple e da Mozilla entregam de graça, sem conta nem serviço novo. No iPhone, só com o app na tela de início. Sem as chaves VAPID, o envio só fica no log (`src/lib/notify.ts`) |
| MCP | O servidor oficial (`@modelcontextprotocol/sdk`), em Streamable HTTP sem sessão, num Route Handler (`src/app/api/mcp/route.ts`). Respostas em JSON, uma por POST, sem container novo |
| Validação e formulários | Zod em tudo. React Hook Form só no formulário de rateio do grupo (uma linha de cotas por membro); `useActionState` nos outros, inclusive o de despesa (descrição, valor, data e "pago por") |
| Testes | Vitest com fast-check, para as invariantes de dinheiro. Playwright entrando por e-mail e senha com usuários do seed, sem passar pelo OAuth do Google |
| Ferramentas | pnpm, Biome e Node LTS |
| Idioma do código | **Inglês** em identificadores, arquivos, rotas (`/groups/[id]/balances`), classes CSS e comentários. Os textos da interface ficam em pt-BR |

## Versões instaladas (2026-12-17)

- Next.js 16.5, React 19.3, Tailwind CSS 4.3, TypeScript 5.9, Zod 4, React Hook Form 7, Vitest 5, fast-check 5, Biome 2.4.
- Drizzle ORM 0.45 com o driver `postgres` 4.3 e o drizzle-kit 0.31; Better Auth 1.7; web-push 4.0; Playwright 1.66.
- O projeto foi criado com o `create-next-app` e o shadcn/ui (estilo `radix-nova`).
- **Cache Components desligado** em `next.config.ts`: toda tela depende da sessão de quem está logado, então cada página lê os dados a cada requisição.
- O Node instalado neste Mac é o 22. A imagem de produção e o CI usam o Node 24 (LTS).
- O `pnpm typecheck` roda o `next typegen` antes do `tsc`, porque os tipos `PageProps` e `LayoutProps` são gerados dentro de `.next`, que não vai para o repo.

## Desenvolvimento local

- O Next roda direto no Mac. O Postgres roda em container (`compose.dev.yaml`, em `127.0.0.1:5433`), na mesma versão e com a mesma configuração da VM.
- O `.env.local` (fora do repo) tem a URL do banco, o segredo do Better Auth e as chaves VAPID; o `.env.example` lista as variáveis. Sem as credenciais do Google, o botão do Google some; sem a chave do Resend, os e-mails aparecem no log do servidor de desenvolvimento.
- `pnpm db:reset` recria o banco local com os dados de exemplo. Todas as pessoas de exemplo entram com a senha de teste de `scripts/seed.ts`, que se recusa a rodar contra produção.
- `pnpm compose:check` sobe localmente o mesmo `compose.yaml` da VM: imagem standalone, serviço `migrate` e Postgres, com os mesmos limites de memória. Serve para conferir antes de um push.
- **Por que o Next não roda em container no dia a dia:**
  - o `next dev` em container continua sendo modo de desenvolvimento, e o Mac é arm64 enquanto a VM é amd64;
  - o ciclo de edição fica mais lento, e o `node_modules` precisaria existir duas vezes.

  A semelhança com a VM vem de testar no CI a mesma imagem que vai para produção.

## Descartado

- **Membros só com nome:** recusado pelo usuário.
- **Next em container no dia a dia, ou devcontainer:** ver "Desenvolvimento local".

