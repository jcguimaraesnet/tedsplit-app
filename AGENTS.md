# Ted Split

App de divisão de despesas para família e amigos, em `https://tedsplit.app`. Os grupos podem ser de qualquer tipo (viagem, evento, festa), o piloto é um réveillon, e o celular é o acesso principal.

O repo é público no GitHub, em `https://github.com/jcguimaraesnet/tedsplit-app`, com a branch `main`.

Desde 2026-12-17, o app está **no ar em `https://tedsplit.app`**, com Postgres, login de verdade (e-mail e senha; Google quando houver credenciais) e deploy automático a cada push na `main` que passa no CI.
Ainda faltam, porque dependem de conta do usuário: a cópia do backup para o R2 e o monitor externo. Ver `docs/infraestrutura.md`.

## Documentação

| Arquivo | Conteúdo |
|---|---|
| `docs/funcionalidades.md` | Escopo das funcionalidades e o que está fora dele. O que não está no escopo está fora: não existe lista "para depois" |
| `docs/stack.md` | Stack do app e desenvolvimento local |
| `docs/infraestrutura.md` | Onde o app roda, build e deploy, DNS, e-mail, login com Google, backup, monitoramento e onde ficam os segredos (sem os valores) |
| `docs/design.md` | Identidade visual: cores, tipografia, layout, movimento e tom dos textos |

Os detalhes do servidor (endereços, acessos e outros serviços da mesma máquina) ficam nas anotações privadas de infraestrutura do usuário, fora deste repo.

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm db:up` | Sobe o Postgres local (`compose.dev.yaml`, em `127.0.0.1:5433`) |
| `pnpm db:reset` | Recria o banco local: migrations e dados de exemplo. As pessoas de exemplo entram com a senha de teste de `scripts/seed.ts` |
| `pnpm db:generate` | Gera uma migration em `drizzle/` a partir de `src/lib/db/schema.ts` |
| `pnpm db:migrate` | Aplica as migrations no banco local |
| `pnpm dev` | Servidor de desenvolvimento (porta 3000; neste Mac a 3000 está ocupada, então use `pnpm dev --port 3210`, como em `.claude/launch.json`). Precisa do `.env.local` (ver `.env.example`) |
| `pnpm test` | Testes do Vitest, inclusive os de propriedade da lógica de rateio |
| `pnpm lint` | Biome: lint e formatação, sem alterar nada |
| `pnpm format` | Biome: corrige o que dá para corrigir sozinho |
| `pnpm typecheck` | TypeScript sem gerar arquivos |
| `pnpm build` | Build de produção (`output: "standalone"`) |
| `pnpm e2e` | Testes Playwright contra o app rodando (padrão: `http://localhost:3210`, com os dados de exemplo) |
| `pnpm compose:check` | Constrói a imagem e sobe o `compose.yaml` do servidor localmente (precisa de um `.env` ao lado) |

## Código

- `src/lib/domain/`: regras de negócio sem dependência do Next. `split.ts` faz o rateio por cotas, os saldos, a simplificação de dívidas e as dívidas diretas, sempre em centavos.
- `src/lib/db/`: esquema do banco (Drizzle) e a conexão. As migrations ficam em `drizzle/`, e `scripts/migrate.mjs` as aplica (o mesmo script roda no servidor).
- `src/lib/data/repository.ts`: o único acesso aos dados. `currentUser()` lê a sessão e manda para a abertura quem não tem.
- `src/lib/auth.ts`: Better Auth. `src/proxy.ts`: manda quem está sem sessão para a abertura (`/start`) e renova o cookie do login a cada abertura.
- `src/lib/notify.ts`: avisos por Web Push. `public/sw.js`: o service worker.
- `src/lib/mcp/`: o MCP ("Acesso para agentes"): as ferramentas e a documentação delas para o agente em `server.ts`, e as respostas em `views.ts`. A rota é `src/app/api/mcp/route.ts`.
- `src/lib/ledger.ts`: as regras de lançar despesa e registrar pagamento, usadas pelas telas e pelo MCP.
- `deploy/`: scripts que rodam no servidor (deploy e backup). `e2e/`: testes Playwright.
- `src/app/actions.ts`: Server Actions, com validação em Zod.
- `src/app/(app)/`: telas do app logado. `src/app/start/`: a abertura, primeira tela de quem não tem sessão. `src/app/(auth)/`: entrar e criar conta.
- `src/components/`: componentes próprios. `src/components/ui/`: componentes do shadcn/ui.

## Regras para agentes

- Escreva em português do Brasil nas conversas e na documentação.
- **Todo o código é em inglês:** identificadores, nomes de arquivos, rotas, classes CSS e comentários. Só os textos que aparecem para o usuário (telas, mensagens de validação, avisos e rótulos de acessibilidade) ficam em pt-BR.
- **Tudo o que um agente precisa saber sobre o app fica neste repo**, nos arquivos da tabela acima. Não use memória fora dele (por exemplo, a memória automática do Claude Code, desligada em `.claude/settings.json`). Decisões e contexto novos entram em `docs/` ou neste arquivo.
- O usuário discute e fecha as decisões ponto a ponto antes de qualquer execução. Quando ele disser que é só discussão, não altere nada.
- **Este repo é público.** Nunca versione segredos (`.env*`, chaves, tokens) nem detalhes do servidor: endereços, usuários pessoais, nomes de recursos na nuvem e os outros serviços da mesma máquina.
- Qualquer mudança no servidor, no proxy, no DNS ou na conta de nuvem precisa de OK explícito do usuário antes. Peça a ele o acesso e o lugar das anotações privadas, onde a mudança é registrada.
- O servidor tem memória e orçamento curtos: nenhum serviço ou recurso novo sem OK.
- Ao mudar algo de infraestrutura, atualize o `docs/infraestrutura.md` junto.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
