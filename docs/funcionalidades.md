# Funcionalidades

Escopo do app, fechado com o usuário em 2026-12-16. O princípio é a simplicidade.
O que não está em "Escopo" está fora. Não existe lista "para depois".

## Escopo

### Contas

- Login com Google ou com e-mail e senha.
- Quem entra continua conectado por **90 dias**, e a contagem recomeça a cada vez que abre o app. Decidido pelo usuário em 2026-12-26: com 7 dias, uma pessoa que precisou entrar de novo usou outro e-mail, ganhou uma conta nova e não achou os grupos dela.
- **Abertura:** quem não tem sessão cai primeiro na abertura, com o Ted, a régua de um rateio de exemplo, uma conversa de exemplo e três caminhos: "Entrar com Google", "Criar conta" e "Entrar com e-mail". Ela avisa que continuar é aceitar os termos de uso e a política de privacidade.
- O cadastro sempre exige uma **chave Pix**, tanto de quem chega pelo link de amizade de alguém quanto de quem se cadastra sem link.
- A chave Pix de uma pessoa só aparece para os membros dos grupos que ela tem em comum com eles. A própria pessoa pode trocar a chave quando quiser.
- **Avatar:** no cadastro por e-mail e senha, e numa etapa logo depois do cadastro pelo Google (junto com a chave Pix), a pessoa pode escolher um avatar ou ficar com as iniciais. Dá para trocar depois em "Sua conta", onde o avatar é o primeiro campo e as opções abrem numa janela, pelo lápis do avatar, para a tela ficar curta. As opções são temas genéricos, sem personagens licenciados (ver `docs/design.md`).
- Só pt-BR.

### Amigos

- Como o mesmo pessoal se junta em vários eventos ao longo do ano, ninguém convida para cada grupo: cada pessoa tem uma lista de **amigos** e adiciona amigos aos grupos.
- A amizade é mútua e não tem outro estado: ou as duas pessoas são amigas, ou não são. Não existe desfazer amizade.
- **Link de amizade:** cada pessoa tem um link pessoal, que pode ser usado várias vezes (por exemplo, mandado no grupo da família). O link não muda: a tela Amigos mostra o link por extenso, para a pessoa ver o que está mandando, e o botão "Copiar meu link". Não há "Gerar link novo" (tirado pelo usuário em 2026-12-17, por ser desnecessário). O usuário decidiu manter assim mesmo sabendo que um link vazado não pode ser invalidado: quem tiver o link pode virar amigo, e amigos podem adicionar a pessoa a grupos onde ela fica visível com nome e chave Pix.
- Quem abre o link e já tem conta vê o convite e toca em "Aceitar amizade de Ana". Quem não tem conta faz o cadastro normal (Google ou e-mail e senha) e já termina amigo de quem mandou o link.
- **Amigos pelo grupo:** quem entra num grupo vira amigo de todos os membros dele.
- A tela **Amigos** abre pela barra de navegação. Ela tem o link de amizade (copiar e gerar novo) e a lista de amigos.

### Grupos

- Qualquer tipo de grupo: viagem, evento, festa. O piloto é um **réveillon**. Nada no app deve supor que o grupo é uma viagem.
- **Adicionar amigos:** quem cria o grupo já marca, na própria tela "Criar grupo", quais amigos entram. Depois, qualquer membro adiciona os próprios amigos pelo botão "Adicionar" da tela de rateio. Não existe convite por link para um grupo.
- Quem é adicionado não escolhe o papel: começa como "só acompanha", e entrar no grupo nunca muda o saldo de ninguém. Para entrar na divisão, alguém do grupo inclui a pessoa no rateio.
- Ninguém é tirado de um grupo depois de entrar. A pessoa adicionada não recebe aviso: o grupo aparece na lista dela, e o feed registra "Ana adicionou Carlos ao grupo".
- **Avatar do grupo:** escolhido ao criar o grupo, entre Viagem ✈️, Festa 🎉, Carnaval 🎭, Aniversário 🎂, Pizza 🍕 e Hambúrguer 🍔. Aparece na lista de grupos e no topo do grupo. Na tela de criar, ele é o primeiro campo e abre as opções numa janela.
- **Editar grupo:** o botão "Editar" do grupo abre uma tela com o nome do grupo editável no topo, a régua e as cotas (sob o divisor "Rateio do grupo"), a simplificação de dívidas e as ações do grupo. "Salvar grupo" grava tudo junto, e a troca de nome entra no feed ("Ana renomeou o grupo de “X” para “Y”."). Pedido do usuário em 2026-12-17.
- **Permissão única:** todo membro vê e faz tudo no grupo, com ou sem cotas: lançar, editar e excluir despesas e pagamentos, mudar o nome e o rateio, adicionar amigos, arquivar e excluir o grupo. Não há administrador, nem quem criou o grupo tem algo a mais. A transparência vem do feed, que registra quem fez cada coisa. Decidido pelo usuário em 2026-12-26.
- O papel de cada membro diz respeito **só à divisão das despesas**, nunca à permissão:
  - **participa do rateio:** tem cotas e recebe uma parte de cada despesa;
  - **só acompanha:** tem zero cotas e não recebe parte de nenhuma despesa. Se pagar uma despesa, tem o valor inteiro a receber.

  Exemplo: num casal, às vezes só o marido entra no rateio e a esposa só acompanha; às vezes é o contrário.
- Não há conceito de família.
- **Excluir grupo:** qualquer membro pode, mas só quando o grupo está vazio: todas as despesas e todos os pagamentos excluídos. O grupo some para todos e não dá para desfazer, mas os eventos dele continuam no feed de quem era membro. A opção fica no fim da tela de rateio.
- **Arquivar grupo:** qualquer membro pode, mas só quando todos os saldos estão quitados. O grupo arquivado sai da lista de grupos, fica só para consulta (ninguém lança, edita, paga, muda o rateio nem adiciona amigos) e pode ser desarquivado por qualquer membro, num aviso no topo do grupo. A opção de arquivar também fica no fim da tela de rateio.
- **Grupos arquivados:** um link discreto no fim da lista de grupos ("1 grupo arquivado") leva à lista dos arquivados. Ele só aparece quando existe algum.

### Rateio

- O rateio é uma **configuração do grupo**, e ela é a fonte da verdade para o cálculo. Não existe divisão escolhida em cada despesa.
- Na tela de rateio, cada membro ocupa **uma linha**, com os botões − e + das cotas ao lado do nome. **Zero cotas é "só acompanha"**: a linha mostra "Só acompanha" embaixo do nome, e o avatar fica vazado.
  Decidido pelo usuário em 2026-12-17, para a tela ficar curta. Substitui a escolha explícita entre "participa do rateio" e "só acompanha", que ocupava um bloco por pessoa.
  As pessoas aparecem em ordem alfabética, na lista e na régua desta tela. Pedido do usuário em 2026-12-26. A ordem de entrada no grupo continua valendo no resto do app e define a cor de cada um.
- Quem participa tem um número inteiro de **cotas**, a partir de 1. Cota 1 para todos dá a divisão igual.
  Não há divisão igual, por valor nem por porcentagem, porque as cotas cobrem esses casos.
- Quem cria o grupo define o rateio. Depois, qualquer membro do grupo pode alterá-lo, pelo botão "Editar" do grupo.
- Ao criar o grupo, quem cria não escolhe o papel: entra no rateio com 1 cota. Papel e cotas, de quem cria e de quem é adicionado, só mudam na tela de rateio do grupo.
- Uma mudança no rateio vale para **todas** as despesas do grupo, inclusive as que já foram lançadas.
- Não existe despesa que vale só para parte do grupo. Quem precisar disso cria outro grupo.

### Despesas

- Qualquer membro do grupo cria, edita e exclui despesas.
- Campos de uma despesa:
  - **descrição**, sem categorias: a descrição basta;
  - **valor**, só em BRL, guardado em centavos (inteiro);
  - **data**, já preenchida com a data em que a despesa é criada;
  - **pago por**, obrigatório: na tela aparece só quem tem cotas, em ordem alfabética. Pedido do usuário em 2026-12-27.
- O "pago por" já vem preenchido com quem está lançando. Quem só acompanha também lança despesas, mas não está na lista: escolhe quem pagou.
- Ao editar uma despesa, quem a pagou continua na lista mesmo que hoje não tenha cotas, com o avatar vazado.
- A regra vale para as telas de despesa e de pagamento. O acesso para agentes (`add_expense` e `record_payment`) ainda aceita qualquer membro.

### Saldos e totais

- O saldo é sempre **de um grupo**. Dentro do grupo, ele fica em Saldos, e o cartão de resumo, no alto, diz o total de cotas e quantas pessoas estão devendo ("11 cotas. 2 pessoas devendo." ou "11 cotas. Tudo acertado."). Na tela inicial, o cartão de cada grupo mostra, numa linha, quantas pessoas estão devendo ("2 pessoas devendo."; sem dívidas, "Tudo acertado."; sem despesas nem pagamentos, "Nenhuma despesa ainda.") e, na linha de baixo, a sua parte: "Você deve R$ 500,00.", "Você tem a receber R$ 500,00.", "Você está quite." ou "Você só acompanha." As duas linhas terminam com ponto final. Decidido pelo usuário em 2026-12-17.
- A tela inicial **não soma os grupos** num total geral, para não confundir.
- Em Saldos, o cartão do topo diz "Seu saldo: você tem a receber:" ou "Seu saldo: você deve:", com o valor embaixo. Em "Para acertar", cada transferência é escrita como dívida: "Carlos deve a você", "Você deve a Rita", "Paulo deve a Rita" (também em "Ver o cálculo"). Pedido do usuário em 2026-12-17.
- O grupo mostra o total gasto e a parte de cada participante no rateio.
- **Simplificar dívidas** é essencial e é uma chave do grupo, ligada por padrão. Qualquer membro pode mudá-la, como o rateio.
  - Ligada: aparecem direto as transferências simplificadas. A memória de cálculo fica num link de detalhamento, sem aparecer de cara.
  - Desligada: cada participante vê quanto deve a cada pessoa que pagou despesas, sem compensar valores entre terceiros.

### Acerto de contas

- O app não movimenta dinheiro e não se integra a nenhum meio de pagamento.
- Numa transferência em que é ela quem paga, a pessoa tem um botão para **copiar a chave Pix** de quem recebe. Nas transferências entre outros membros, o botão não aparece. Não há QR Code.
- **Registrar pagamento:** qualquer membro registra no grupo que um valor foi pago, e o pagamento entra no cálculo dos saldos.
  - Um pagamento tem **pago por**, **recebido por** e **valor**. Nas duas listas da tela aparece só quem tem cotas, em ordem alfabética. Pedido do usuário em 2026-12-27.
  - O "pago por" vem preenchido com quem está registrando, quando tem cotas.
  - **Exceção:** quem não tem cotas mas está numa transferência sugerida em Saldos, ou no pagamento que está sendo editado, continua na lista em que já estava. Sem isso, não daria para acertar a dívida.
  - Ao lado de cada transferência que o saldo sugere, um botão "registrar pagamento" abre o formulário já preenchido com quem paga, quem recebe e o valor. A pessoa pode ajustar antes de salvar.
  - Qualquer membro pode editar ou excluir um pagamento registrado.
  - Os pagamentos registrados ficam na aba **Pagamentos** do grupo, entre Despesas e Saldos. Como numa despesa, tocar num pagamento abre a tela dele, para editar (pago por, recebido por e valor) ou excluir.

### Avisos

- O app manda avisos no celular (notificações do aparelho) em **só dois casos**:
  - **Pagamento registrado:** na tela de registrar pagamento, "Avisar Rita no celular" vem marcado, e quem recebeu é avisada. Dá para desmarcar. Não aparece quando quem recebe é a própria pessoa que registra, nem ao editar um pagamento.
  - **Lembrar dívida:** em Saldos, nas transferências de quem te deve, um ícone discreto de sino manda um lembrete para quem deve, com o valor e o grupo. Vale **um lembrete por dia** para cada pessoa em cada grupo (dia de Brasília): depois disso, o sino fica apagado e, se tocado, explica que dá para lembrar de novo amanhã.
- Nada mais gera aviso: entrar num grupo, despesas, rateio e o resto ficam só no feed.
- **Permissão:** logo depois do cadastro, pelos dois caminhos (e-mail e Google), uma tela pergunta "Quer receber avisos no celular?", com "Ativar avisos" e "Agora não". Quem pula liga depois pelo interruptor "Avisos neste aparelho", em "Sua conta". A permissão vale por aparelho.
- **iPhone:** os avisos só funcionam com o Ted Split na tela de início (iOS 16.4 ou mais novo). No Safari comum, no lugar do botão, a tela explica como adicionar o app à tela de início.
- Os avisos usam Web Push, o padrão dos navegadores, sem custo (ver `docs/stack.md`).
- Os avisos são enviados de verdade desde 2026-12-17.

### Acesso para agentes (MCP)

- O app tem um **MCP** em `https://tedsplit.app/api/mcp`, para agentes de IA, como o Hermes do usuário no WhatsApp. Pedido pelo usuário em 2026-12-17: primeiro só para consulta e, no mesmo dia, também para lançar despesas e registrar pagamentos.
- **Token:** cada pessoa gera o seu em "Sua conta" → "Acesso para agentes". É um por conta e aparece uma vez só, na hora em que é gerado. "Gerar outro token" troca o atual, e "Revogar token" apaga. A tela mostra quando o token foi criado e usado pela última vez.
- O agente manda o token no cabeçalho `Authorization: Bearer`. Sem um token válido, o MCP responde 401. Ele fica aberto pela internet, protegido só pelo token (decisão do usuário).
- **Ferramentas:**
  - `list_groups`: os grupos ativos da pessoa, com o total gasto e o saldo dela em cada um;
  - `get_group`: um grupo ativo, com os membros (id, cotas e chaves Pix), os saldos de todos, quem paga quem (com a chave Pix de quem recebe), as últimas 20 despesas e os últimos 10 pagamentos;
  - `add_expense`: lança uma despesa, como "Lançar despesa" no app. Recebe o grupo, a descrição, o valor em centavos, quem pagou (id de qualquer membro) e a data (sem data, vale o dia de hoje em Brasília);
  - `record_payment`: registra um pagamento já feito, como "Registrar pagamento" no app. Recebe o grupo, quem pagou, quem recebeu (dois membros diferentes, com ou sem cotas), o valor em centavos e se avisa quem recebeu (sim, por padrão).
- **Regras das duas operações:** as mesmas do app (`src/lib/ledger.ts`), só nos grupos ativos de que a pessoa é membro. O rateio é sempre o do grupo. No feed, aparecem como feitas pela pessoa dona do token, igual ao app. O aviso de pagamento segue o app: vai para quem recebeu, a não ser que seja a própria pessoa.
- **Confirmação:** a documentação das ferramentas manda o agente repetir o que vai gravar (grupo, valor, quem pagou e data, ou quem pagou a quem) e só gravar depois do "sim" da pessoa. Decisão do usuário. O app não tem como obrigar.
- O MCP não edita nem exclui nada: erros se corrigem no app. E-mails nunca saem por ele; as chaves Pix saem, por decisão do usuário.

### Feed

- O **feed** é um só, com os eventos de todos os grupos da pessoa, do mais novo para o mais antigo. Cada evento mostra o grupo de onde veio. Ele não fica dentro do grupo: abre pela barra de navegação.
- É alimentado por um histórico de eventos e também serve para eventuais auditorias, o que importa porque qualquer membro edita e exclui despesas e pagamentos, muda o rateio e exclui ou arquiva o grupo.
- Não é um versionamento dos dados: é a lista do que aconteceu e de quem fez. Por exemplo: membro adicionado, grupo renomeado, rateio alterado, simplificação ligada ou desligada, despesa lançada, editada ou excluída, pagamento registrado, editado ou excluído, e grupo arquivado, desarquivado ou excluído.
- **Nenhum evento é apagado.** Excluir uma despesa ou um grupo não remove os eventos correspondentes. Os eventos de um grupo excluído continuam visíveis para quem era membro dele, marcados como "(excluído)".
- **Filtros:** no alto do feed, um filtro de grupo (só os grupos ativos) e um de amigo. O de amigo mostra o que a pessoa fez e o que é sobre ela: um pagamento dela ou para ela, ou ela entrando num grupo. Os filtros ficam no endereço (`?group=…&person=…`), e, sem resultados, a tela oferece "Limpar filtros". Pedido do usuário em 2026-12-17.

### Plataforma

- App web pensado primeiro para o celular e instalável como PWA.
- **Privacidade e termos de uso**, em páginas públicas (`/privacy` e `/terms`), pedidas pelo login com Google e pela LGPD. A abertura e o rodapé de "Entrar" e "Criar conta" avisam que usar o app é aceitar as duas e levam a elas. Dentro do app não há outro link: a abertura basta (decisão do usuário, 2026-12-17).
  - Responsável pelos dados: Júlio Guimarães. Contato: `contato@tedsplit.app`.
  - Não há exclusão de conta dentro do app: ela é feita a pedido, pelo e-mail de contato, com resposta em até 15 dias. Os dados pessoais saem, e as despesas e os pagamentos da pessoa continuam nos grupos, sem o nome dela.
  - A página de privacidade lista o que o app guarda e quem trata os dados. Ela muda junto com o esquema do banco e com os serviços de `docs/infraestrutura.md`.

## Fora do escopo

Decidido pelo usuário: nada disto entra no app, nem depois.

- Despesas entre amigos fora de um grupo.
- Qualquer conceito de débito avulso.
- Divisão igual, por valor ou por porcentagem, divisão escolhida em cada despesa e divisões padrão salvas.
- Total geral na tela inicial.
- Despesas recorrentes.
- Modo off-line.
- Categorias de despesa.
- Outros idiomas.
- Outras moedas e conversão de moeda.
- QR Code do Pix e qualquer integração de pagamento.
- Recibos, seja a foto, seja a leitura automática.
- Itemização (dividir uma conta item por item).
- Gráficos.
- Pesquisa de despesas.
- Importação de transações bancárias.
- Anúncios e planos pagos.

## Origem

O escopo partiu dos 24 recursos listados na página inicial de splitwise.com (14 gratuitos e 10 Pro), lidos em 2026-12-16.
Entraram, adaptados: grupos, divisão por partes (só cotas, e só no grupo), saldos, simplificar dívidas, gastos totais, sincronização (por ser um app web), despesas sem limite e o acerto de contas (só o registro do pagamento, com a chave Pix). O resto está em "Fora do escopo".
