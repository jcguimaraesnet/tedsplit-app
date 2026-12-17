# Ted Split

App de divisão de despesas para família e amigos, em `https://tedsplit.app`. Os grupos podem ser de qualquer tipo (viagem, evento, festa), o piloto é um réveillon, e o celular é o acesso principal.

Em 2026-12-16, este repo ainda não tem código. O repo é público no GitHub, em `https://github.com/jcguimaraesnet/tedsplit-app`, com a branch `main`. Há só este arquivo, o `.gitignore`, o `CLAUDE.md` (que só importa este arquivo), o `.claude/settings.json` e a documentação em `docs/`.

## Documentação

| Arquivo | Conteúdo |
|---|---|
| `docs/funcionalidades.md` | Escopo das funcionalidades e o que está fora dele. O que não está no escopo está fora: não existe lista "para depois" |
| `docs/stack.md` | Stack do app e desenvolvimento local |
| `docs/infraestrutura.md` | Onde o app roda, build e deploy, DNS, e-mail, login com Google, backup, monitoramento e onde ficam os segredos (sem os valores) |

Os detalhes do servidor (endereços, acessos e outros serviços da mesma máquina) ficam nas anotações privadas de infraestrutura do usuário, fora deste repo.

## Regras para agentes

- Escreva em português do Brasil.
- **Tudo o que um agente precisa saber sobre o app fica neste repo**, nos arquivos da tabela acima. Não use memória fora dele (por exemplo, a memória automática do Claude Code, desligada em `.claude/settings.json`). Decisões e contexto novos entram em `docs/` ou neste arquivo.
- O usuário discute e fecha as decisões ponto a ponto antes de qualquer execução. Quando ele disser que é só discussão, não altere nada.
- **Este repo é público.** Nunca versione segredos (`.env*`, chaves, tokens) nem detalhes do servidor: endereços, usuários pessoais, nomes de recursos na nuvem e os outros serviços da mesma máquina.
- Qualquer mudança no servidor, no proxy, no DNS ou na conta de nuvem precisa de OK explícito do usuário antes. Peça a ele o acesso e o lugar das anotações privadas, onde a mudança é registrada.
- O servidor tem memória e orçamento curtos: nenhum serviço ou recurso novo sem OK.
- Ao mudar algo de infraestrutura, atualize o `docs/infraestrutura.md` junto.
