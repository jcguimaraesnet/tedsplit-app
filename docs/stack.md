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
| Framework | Next.js (App Router) + TypeScript, na última versão estável. Server Actions nas mutações; Route Handlers só em `/api/auth/*` e `/api/health` |
| Banco | Postgres 18 (imagem alpine), dedicado e em container |
| ORM | Drizzle. Migrations em SQL, geradas pelo `drizzle-kit` e versionadas no repo. No deploy, um serviço `migrate` as aplica com o migrator do `drizzle-orm` (o `drizzle-kit` não entra na imagem standalone) |
| Login | Better Auth com **Google e com e-mail e senha**, os dois em produção. Sessões no Postgres. Contas com o mesmo e-mail verificado se vinculam |
| Membros | Todo membro tem conta. **Não há membros só com nome** (recusado pelo usuário) |
| E-mail | **Resend**, para verificação do endereço e "esqueci a senha". As alternativas descartadas estão em `docs/infraestrutura.md` |
| Interface | Tailwind + shadcn/ui, pensado primeiro para o celular e instalável como PWA |
| Avisos no celular | **Web Push**, o padrão dos navegadores: service worker do PWA, chaves VAPID e a biblioteca `web-push`, com as inscrições dos aparelhos no Postgres. Os servidores de push do Google, da Apple e da Mozilla entregam de graça, sem conta nem serviço novo. No iPhone, só com o app na tela de início. O protótipo só registra em log (`src/lib/notify.ts`) |
| Validação e formulários | Zod em tudo. React Hook Form só no formulário de rateio do grupo (uma linha de cotas por membro); `useActionState` nos outros, inclusive o de despesa (descrição, valor, data e "pago por") |
| Testes | Vitest com fast-check, para as invariantes de dinheiro. Playwright entrando por e-mail e senha com usuários do seed, sem passar pelo OAuth do Google |
| Ferramentas | pnpm, Biome e Node LTS |
| Idioma do código | **Inglês** em identificadores, arquivos, rotas (`/groups/[id]/balances`), classes CSS e comentários. Os textos da interface ficam em pt-BR |

## Versões instaladas (2026-12-16)

- Next.js 16.5, React 19.3, Tailwind CSS 4.3, TypeScript 5.9, Zod 4, React Hook Form 7, Vitest 5, fast-check 5, Biome 2.4.
- O projeto foi criado com o `create-next-app` e o shadcn/ui (estilo `radix-nova`).
- **Cache Components desligado** em `next.config.ts`: enquanto os dados vêm do armazenamento em memória, cada página lê os dados a cada requisição. Reavaliar quando o banco entrar.
- O Node instalado neste Mac é o 22. A imagem de produção ainda vai fixar a versão LTS.

## Desenvolvimento local

- O Next roda direto no Mac. O Postgres roda em container, na mesma versão e com a mesma configuração da VM.
- Um comando sobe localmente o mesmo `compose.yaml` da VM: imagem standalone, serviço `migrate` e Postgres, com os mesmos limites de memória. Serve para conferir antes de um push.
- **Por que o Next não roda em container no dia a dia:**
  - o `next dev` em container continua sendo modo de desenvolvimento, e o Mac é arm64 enquanto a VM é amd64;
  - o ciclo de edição fica mais lento, e o `node_modules` precisaria existir duas vezes.

  A semelhança com a VM vem de testar no CI a mesma imagem que vai para produção.

## Descartado

- **Membros só com nome:** recusado pelo usuário.
- **Next em container no dia a dia, ou devcontainer:** ver "Desenvolvimento local".

