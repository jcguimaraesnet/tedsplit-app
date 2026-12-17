# Design

Identidade visual do app, definida em 2026-12-16. Os valores estão em `src/app/globals.css`, com nomes em inglês, como todo o código.

## Ideia

Antes do app, a conta do grupo era feita num guardanapo ou numa folha de caderno, com caneta azul, e alguém passava marca-texto no valor de cada um.
O Ted Split parte disso, com contenção:

- o texto e as ações têm a cor da **caneta azul**;
- os divisores têm a cor da **pauta** do caderno;
- o **marca-texto** amarelo só aparece no que é seu: o seu saldo e o que você precisa fazer;
- a **caneta vermelha** marca dívida, erro e exclusão.

O elemento memorável é a **régua do rateio** (`SplitBar`, em `src/components/split-bar.tsx`): uma faixa dividida na proporção das cotas, com uma cor por participante.
Ela aparece no topo do grupo e se mexe ao vivo quando alguém muda as cotas. Todo o resto fica quieto.
Cada faixa mostra o primeiro nome da pessoa, cortado com reticências se não couber. Quando a faixa fica estreita, mostra as iniciais; quando fica mínima, só a primeira letra.

Não há letra cursiva, fundo pautado, textura de papel nem ícones de caderno. A referência fica só na cor e na hierarquia.

## Logo: o Ted

O Ted é o agente de IA que o grupo do usuário já conhece no WhatsApp, então o logo é um robozinho, e todo mundo entende que é ele.

- Cabeça arredondada na cor da caneta azul, com antena, orelhas e olhos brancos com pupila.
- A boca é a régua do rateio: três faixas nas cores das pessoas, de larguras diferentes. Assim o logo e o elemento memorável do app são a mesma ideia.
- O componente fica em `src/components/ted-logo.tsx`: `TedMark` (só o robô) e `TedLogo` (o robô ao lado de "Ted Split"). O ícone do app (`src/app/icon.svg`) usa o mesmo desenho invertido: robô branco sobre fundo azul. As versões PNG, que o iPhone usa na tela de início e o Android no PWA, saem do mesmo desenho (`src/lib/robot-icon.tsx`): `apple-icon` (180 px) e `/pwa-icon/192`, `/512` e `/maskable`, este com mais margem para o recorte do Android.
- O robô aparece só como marca: no cabeçalho da tela inicial, na entrada e no ícone. Não vira mascote espalhado pelas telas.

## Cores

| Nome | Token | Valor | Uso |
|---|---|---|---|
| Papel | `paper` | `#FFFFFF` | Fundo das telas |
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
- Escala para o celular: 14, 16 (texto), 18, 22, 28 (nome do grupo) e 40 (valor em destaque).
- Valores usam algarismos tabulares e ficam alinhados à direita nas listas.
- Nada de caixa-alta em rótulos e nada de rótulo decorativo acima dos títulos.

## Layout

- Uma coluna de até 30 rem, centralizada. No celular, ela ocupa a tela toda; em telas largas, fica sobre o fundo.
- Texto alinhado à esquerda e valores à direita.
- Listas separadas por linhas de pauta, e não por cartões.
- A ação principal de cada tela fica numa barra fixa embaixo, ao alcance do polegar.
- Alvos de toque com pelo menos 44 px de altura.

```
┌──────────────────────────────┐
│ ‹  Réveillon em Búzios     ⚙ │
│ R$ 8.430,00 gastos até agora │
│ ████▓▓▓▓▓▓░░░▒▒▒▒▒▒▒▒        │  régua do rateio
│ 4 no rateio, 2 acompanham    │
│ [Despesas] [Saldos] [Feed]   │
├──────────────────────────────┤
│ Aluguel da casa   R$ 3.600,00│
│ Júlio pagou, 28 de dez.      │
├──────────────────────────────┤
│ …                            │
│ [      Lançar despesa      ] │  barra fixa
└──────────────────────────────┘
```

## Movimento

- Só um momento orquestrado: o marca-texto passa sob o seu saldo quando a aba Saldos abre.
- A régua anima a largura das faixas quando as cotas mudam, como resposta à ação da pessoa.
- Tudo respeita `prefers-reduced-motion`.

## Texto

- Português do Brasil, frases curtas, verbos no imperativo nos botões: "Lançar despesa", "Registrar pagamento", "Copiar chave Pix".
- A mesma ação tem o mesmo nome do botão ao aviso: "Lançar despesa" gera "Despesa lançada".
- Tela vazia convida a agir, e erro diz o que aconteceu e como resolver, sem pedir desculpas.
