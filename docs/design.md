# Design

Identidade visual do app, definida em 2026-12-16 e revista em 2026-12-17 (proposta "Caderno vivo": cartões sobre a mesa e barra de navegação na tela inicial). Os valores estão em `src/app/globals.css`, com nomes em inglês, como todo o código.

## Ideia

Antes do app, a conta do grupo era feita num guardanapo ou numa folha de caderno, com caneta azul, e alguém passava marca-texto no valor de cada um.
O Ted Split parte disso, com contenção:

- o texto e as ações têm a cor da **caneta azul**;
- os divisores têm a cor da **pauta** do caderno;
- o **marca-texto** amarelo só aparece no que é seu: o seu saldo e o que você precisa fazer;
- a **caneta vermelha** marca dívida, erro e exclusão.

O elemento memorável é a **régua do rateio** (`SplitBar`, em `src/components/split-bar.tsx`): uma faixa dividida na proporção das cotas, com uma cor por participante.
Ela aparece no topo do grupo, num cartão com o total gasto, e se mexe ao vivo quando alguém muda as cotas. Todo o resto fica quieto.
Cada faixa é uma peça arredondada, separada das vizinhas por um pequeno vão, para que cada pessoa se leia como um bloco.
Cada faixa mostra o primeiro nome da pessoa, cortado com reticências se não couber. Quando a faixa fica estreita, mostra as iniciais; quando fica mínima, só a primeira letra.
No canto superior direito de cada faixa, um círculo pequeno, com a borda na cor da pessoa, mostra as cotas dela. Ele fica sobre a quina, para não cobrir o nome, e some junto com a letra quando a faixa é mínima. A régua fina da tela inicial não tem nomes nem círculos. Pedido do usuário em 2026-12-26.

Não há letra cursiva, fundo pautado, textura de papel nem ícones de caderno. A referência fica só na cor e na hierarquia.

## Logo: o Ted

O Ted é o agente de IA que o grupo do usuário já conhece no WhatsApp, então o logo é um robozinho, e todo mundo entende que é ele.

- Cabeça arredondada na cor da caneta azul, com antena, orelhas e olhos brancos com pupila.
- A boca é a régua do rateio: três faixas nas cores das pessoas, de larguras diferentes. Assim o logo e o elemento memorável do app são a mesma ideia.
- O componente fica em `src/components/ted-logo.tsx`: `TedMark` (só o robô) e `TedLogo` (o robô ao lado de "Ted Split"). O ícone do app (`src/app/icon.svg`) usa o mesmo desenho invertido: robô branco sobre fundo azul. As versões PNG, que o iPhone usa na tela de início e o Android no PWA, saem do mesmo desenho (`src/lib/robot-icon.tsx`): `apple-icon` (180 px) e `/pwa-icon/192`, `/512` e `/maskable`, este com mais margem para o recorte do Android.
- O robô aparece só como marca: no cabeçalho da tela inicial, na entrada e no ícone. Não vira mascote espalhado pelas telas.
- A **abertura** (`/start`, primeira tela de quem não tem sessão) é o único lugar onde o Ted aparece grande: branco, num disco azul-caneta, com a antena amarela. Ele cai uma vez ao abrir e depois segue flutuando, piscando e com a antena pulsando, com anéis que se espalham em volta.
- Abaixo dele, nesta ordem: a régua do rateio de exemplo (Ana, Carlos, Rita e Paulo, com as cotas embaixo), a frase "Um app de rateio de contas para você conversar na sua inteligência artificial.", uma conversa de exemplo com o Ted (só ilustração: o app não tem conversa) e um painel branco com "Entrar com Google", "Criar conta" e "Entrar com e-mail".

## Cores

| Nome | Token | Valor | Uso |
|---|---|---|---|
| Papel | `paper` | `#FFFFFF` | Fundo das telas de formulário e dos cartões |
| Mesa | `desk` | `#F3F5FA` | Fundo das telas com cartões: a inicial e as abas do grupo |
| Fundo | `backdrop` | `#EDF1F7` | Em telas largas, em volta da coluna do app; áreas rebaixadas |
| Caneta azul | `ink` | `#1C3D96` | Títulos, valores, botões principais, links e foco |
| Grafite | `graphite` | `#2B2F3A` | Texto corrido |
| Lápis | `pencil` | `#5F6577` | Texto secundário |
| Pauta | `rule` | `#DCE3EF` | Divisores e bordas |
| Marca-texto | `highlighter` | `#FFE24D` | Só o que é do usuário: o saldo dele |
| Caneta vermelha | `correction` | `#B83A23` | "Você deve", erros e exclusão |
| Caneta verde | `approval` | `#1D7A4A` | Avisos de sucesso: fundo verde, texto branco e título em negrito |

Cada participante recebe uma cor de uma paleta de oito lápis de cor (`PERSON_COLORS`, em `src/lib/format.ts`), na ordem em que entrou no grupo.
Quem só acompanha aparece com o avatar vazado, só com o contorno na sua cor.
A cor identifica a pessoa na régua e no avatar, e não tem outro significado.

## Avatares

- Quem quiser troca as iniciais por um avatar, desenhado com o emoji do próprio aparelho dentro do círculo na cor da pessoa (`src/lib/avatars.ts`).
- Opções: Oceano 🌊, Super-herói 🦸, Ratinho 🐭, Cachorrão 🐕, Filhote 🐶, Pirata 🏴‍☠️, Dinossauro 🦖 e Sereia 🧜‍♀️.
- Os grupos também têm avatar, escolhido na criação: Viagem ✈️, Festa 🎉, Carnaval 🎭, Aniversário 🎂, Pizza 🍕 e Hambúrguer 🍔. Ele fica num quadrado arredondado em tom claro de azul, para não se confundir com o círculo das pessoas.
- **Sem personagens licenciados:** o usuário pediu Moana, Homem-Aranha, Mickey, Pateta, Bluey e Ariel, que são personagens protegidos (Disney, Marvel, BBC). O app usa temas genéricos no mesmo espírito. Personagens assim só entrariam com licença.

## Tipografia

- Uma família só: **Atkinson Hyperlegible Next**, criada para leitura por pessoas com baixa visão.
  O grupo reúne gente de todas as idades olhando valores no celular, e ela distingue bem 0 de O e 1 de l.
- Escala para o celular: 13 (rótulos da barra de navegação), 14, 16 (texto), 18, 22, 32 ("Seus grupos") e 36 a 38 (valores em destaque).
- Valores usam algarismos tabulares e ficam alinhados à direita nas listas.
- Nada de caixa-alta em rótulos e nada de rótulo decorativo acima dos títulos.

## Layout

- Uma coluna de até 30 rem, centralizada. No celular, ela ocupa a tela toda; em telas largas, fica sobre o fundo.
- **Exceção: a abertura.** Em telas de computador (a partir de 1024 px), ela ocupa a janela inteira em duas colunas: à esquerda o Ted, a régua, a frase e os botões; à direita a conversa de exemplo. No celular e no tablet, segue a coluna, como o resto do app.
- O logo das telas "Entrar" e "Criar conta" leva de volta à abertura.
- As telas de entrada ("Entrar", "Criar conta", o convite de um amigo e a troca de senha) contam a mesma história da abertura: o slogan e a mesma régua de exemplo (Michelle, Rafael, André e Fabiana), sem o Ted grande nem a conversa. A régua e o slogan ficam num componente só (`src/components/example-split.tsx`), para não divergirem. Pedido do usuário, 2026-12-17.
- Texto alinhado à esquerda e valores à direita.
- Na tela inicial e nas abas do grupo, o conteúdo fica em **cartões** brancos de cantos bem arredondados (24 px), com sombra leve, sobre a mesa. Dentro de um cartão, as linhas continuam separadas pela pauta.
- As telas de formulário (lançar despesa, rateio, conta) continuam em papel, sem cartões.
- A ação principal de cada tela fica numa barra fixa embaixo, ao alcance do polegar.
- As quatro telas principais têm a mesma barra de navegação embaixo: Grupos (a tela inicial), Feed, Amigos e Conta (com o avatar da pessoa). Elas não têm seta de voltar. Na tela inicial, "Criar grupo" flutua acima da barra, à direita. Dentro do grupo e nos formulários não há barra de navegação: no grupo, a barra fixa é a de "Lançar despesa".
- Na tela "Sua conta", "Acesso para agentes" (ícone de robô) é um botão de ícone na barra de cima, ao lado de "Sair".
- Em "Sua conta", o avatar abre o formulário: o círculo grande com um lápis e o nome do avatar ao lado formam um só botão, que abre a grade numa janela (`src/components/avatar-field.tsx`). Sem botão "Trocar avatar" à parte, que repetia o lápis (pedido do usuário, 2026-12-17). O cadastro continua com a grade aberta.
- O feed tem, no alto, dois seletores lado a lado (grupo e amigo). Escolhidos, ficam com a borda e o texto em azul-caneta.
- Em "Criar grupo", o avatar do grupo é o primeiro campo, no mesmo formato do avatar da conta: o quadrado com o lápis abre as opções numa janela (`src/components/group-avatar-field.tsx`). Antes da escolha, o quadrado fica tracejado, com "Toque para escolher".
- No grupo, o botão da barra de cima se chama "Editar" (antes, "Rateio") e abre a tela "Editar grupo". Nela, a barra de cima é o próprio nome do grupo, editável no lugar, com um lápis à direita. Sob a régua, um divisor com o texto "Rateio do grupo" abre a lista de membros, e o botão fixo é "Salvar grupo", que gera o aviso "Grupo salvo".
- A tela Amigos mostra o link de amizade por extenso, num bloco que se seleciona de uma vez, acima de "Copiar meu link".
- Na tela de rateio, cada pessoa é uma linha: avatar, nome e, à direita, − e + com o número de cotas no meio. Com 0 cotas, o número fica cinza e "Só acompanha" aparece embaixo do nome. O interruptor de avisos fica junto dos dados, e "Salvar dados" é o último elemento da tela.
- Todo botão mostra a mãozinha do mouse. Os itens da barra de navegação reagem ao passar o mouse: o botão inteiro ganha fundo, num quadrado de cantos arredondados, e o texto fica azul-caneta. A pílula do ícone só marca a tela atual e, no hover, some no fundo do quadrado: um hover só (pedido do usuário, 2026-12-17).
- As abas do grupo (Despesas, Pagamentos e Saldos) são um seletor em pílula: a aba aberta fica num botão branco.
- Cada grupo da tela inicial mostra duas linhas discretas, no mesmo estilo (texto pequeno, lápis): "2 pessoas devendo" e, embaixo, a sua parte, como "Você deve R$ 500,00" ou "Você só acompanha". Sem destaque de cor nem marca-texto no cartão: o destaque fica para a aba Saldos (pedido do usuário, 2026-12-17).
- No cartão de resumo do grupo, embaixo da régua, uma linha discreta diz o total de cotas e quantas pessoas estão devendo: "11 cotas. 2 pessoas devendo." (pedido do usuário, 2026-12-26). A segunda frase é a mesma da tela inicial (`debtorsLine`, em `src/lib/format.ts`). Os avatares de quem só acompanha saíram dali (pedido do usuário, 2026-12-17). Antes do primeiro lançamento, a linha mostra só as cotas, porque a aba Despesas já diz "Nenhuma despesa ainda."
- Alvos de toque com pelo menos 44 px de altura.

```
┌──────────────────────────────┐
│ ‹  Réveillon em Búzios Editar│
│ ╭──────────────────────────╮ │
│ │ Gastos até agora         │ │
│ │ R$ 7.804,97              │ │
│ │ [Ana][Carlos][Ri][Paulo] │ │  régua do rateio
│ │ 8 cotas. 2 pessoas deve… │ │
│ ╰──────────────────────────╯ │
│ (Despesas|Pagamentos|Saldos) │  abas em pílula
│ ╭──────────────────────────╮ │
│ │ Aluguel da casa  4.800,00│ │
│ │ Ana pagou · 20 de nov.   │ │
│ ╰──────────────────────────╯ │
│ [      Lançar despesa      ] │  barra fixa
└──────────────────────────────┘
```

## Movimento

- Dois momentos orquestrados:
  - na abertura, de cima para baixo: o Ted cai, a régua se monta faixa por faixa e mostra as cotas, a frase sobe, as mensagens da conversa de exemplo entram uma a uma (com o Ted "digitando") e o marca-texto passa sob "sua inteligência artificial". Isso acontece uma vez, ao carregar; depois só o Ted segue se mexendo;
  - o marca-texto preenche o cartão do seu saldo quando a aba Saldos abre.
- Nas telas de entrada, a mesma régua se monta e o marca-texto passa sob o slogan, mais cedo que na abertura, porque lá não há conversa antes.
- A régua anima a largura das faixas quando as cotas mudam, como resposta à ação da pessoa.
- Tudo respeita `prefers-reduced-motion`.

## Texto

- Português do Brasil, frases curtas, verbos no imperativo nos botões: "Lançar despesa", "Registrar pagamento", "Copiar chave Pix".
- A mesma ação tem o mesmo nome do botão ao aviso: "Lançar despesa" gera "Despesa lançada".
- Tela vazia convida a agir, e erro diz o que aconteceu e como resolver, sem pedir desculpas.
