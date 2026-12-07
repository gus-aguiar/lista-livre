# Proposta do designer — Ciclo 2

- Data: 2026-12-07. Responde às três piores fricções que sobraram em [ciclo-1-depois.md](ciclo-1-depois.md) e à fricção nova (N1 e N3), pela regra de corte do [estatuto](../ESTATUTO.md).
- Base: `main` em `7e7331a`, lendo `src/main.jsx`, `src/style.css` e `server/store.mjs`. Nada em `src/` nem em `server/` foi alterado.
- Os esboços têm 39 colunas: cada coluna vale 10px de uma tela de 390px. São de posição, não de medida.
- Nada aqui foi implementado nem testado. O que depende de medida real está em "Não verificado".

## Resumo

| #   | Fricção                                        | Mudança mínima                                                                                                | Toques (roteiro)                        |
| --- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 1   | T2: simulado montado uma questão por vez       | Botão "Adicionar as 12 desta página" acima dos cartões, com "Desfazer"                                        | T2: 22 → 11                             |
| 2   | T1, T3: busca por assunto traz outras áreas    | Quando o assunto é claramente de uma área, as questões dessa área vêm primeiro; nenhuma sai do resultado      | T1: 25 → 24 (ver ressalva). T3: 12 → 12 |
| 3   | T4: "Abrir" não mostra a lista; lista sem data | "Abrir" já abre a folha da lista; cada lista salva mostra "salva hoje às 14:32"                               | T4: 20 → 19                             |
| 4   | T5, T4: "Enviar" fora da tela; aviso cobre     | "Salvar lista" e "Enviar para um colega" sobem para o rodapé fixo; com a lista aberta o aviso aparece no topo | T5: 8 → 8, sem rolar. T4: sem espera    |

---

## 1. Simulado montado uma questão por vez (T2)

### Mudança mínima

Um botão **"Adicionar as 12 desta página"** logo acima do primeiro cartão. Um toque põe na lista todas as questões que estão na página. Não é um montador de simulado: é o mesmo "Adicionar" de hoje, feito para a página inteira.

### Onde fica

Entre a linha "619 questões encontradas" e o primeiro cartão. É o ponto para onde a tela já rola quando a pessoa toca em "Ver N questões" nos filtros (`resultsRef`, `src/main.jsx:1644`), então o botão aparece sem rolar.

Só aparece quando há **busca ou filtro ativo**. Na tela inicial sem filtro (o acervo inteiro) ele não aparece: ali, adicionar 12 de uma vez seria quase sempre engano.

```
┌─────────────────────────────────────┐
│ [≡ Filtros 2]          619 questões │
│                                     │
│ 619 questões encontradas            │
│ ┌─────────────────────────────────┐ │
│ │  + Adicionar as 12 desta página │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ [Ciências da natureza]          │ │
│ │ ENEM 2023 • Questão 91          │ │
│ │ O número de abelhas encontra-se │ │
│ │ em declínio em várias regiões…  │ │
│ │ Ver questão →     [+ Adicionar] │ │
│ └─────────────────────────────────┘ │
│ ...                                 │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

### Textos exatos

| Situação                                  | Texto do botão                                        |
| ----------------------------------------- | ----------------------------------------------------- |
| Nenhuma questão da página está na lista   | **Adicionar as 12 desta página**                      |
| Algumas já estão (ex.: 3 de 12)           | **Adicionar as outras 9 desta página**                |
| Falta só uma                              | **Adicionar a outra questão desta página**            |
| Todas já estão (botão desligado)          | ✓ As 12 desta página já estão na lista                |
| Página com menos de 12 (última página)    | O número é o da página: "Adicionar as 7 desta página" |
| Aviso depois de tocar                     | **12 adicionadas · 12 na lista** — botão **Desfazer** |
| Aviso se a lista passaria de 500 questões | A lista chegou ao limite de 500 questões.             |

### O que acontece ao tocar

1. Entram na lista, na ordem da página, as questões que ainda não estavam. As que já estavam ficam onde estavam.
2. Os 12 cartões passam a mostrar "✓ Adicionada" e o contador do rodapé sobe para 12.
3. Aparece o aviso com **Desfazer**, por 6 segundos. Desfazer volta a lista ao que era antes do toque.
4. O botão vira "✓ As 12 desta página já estão na lista", desligado. Na página seguinte ele volta a valer.

### O que reaproveita

- `add` (`src/main.jsx:1081`), chamado para cada `result.items` que não está em `list.questionIds`. Um único `setList`.
- `undo` e o botão "Desfazer" do aviso (`src/main.jsx:1053-1064` e `2031-2041`): hoje já guardam a lista anterior ao remover uma questão; aqui guardam a lista anterior ao toque.
- Estilo `save-button` (borda, fundo claro, 44px), largura inteira. Nenhum estilo novo.

### Toques

Pelo roteiro da T2: Filtros (1) + área (2) + prova (2) + "Ver N questões" (1) + **"Adicionar as 12 desta página" (1)** + "Ver lista" (1) + título (1) + "Visualizar e imprimir" (1) + "Imprimir / salvar PDF" (1) = **11**, contra 22.

Projeção, não medida: o simulado de 45 questões passa de 45 toques + 3 trocas de página para 4 toques + 3 trocas de página.

### O que NÃO fazer

- **Botão "Montar simulado do ENEM"** que escolhe 45 questões sozinho: é funcionalidade nova (qual ano? qual dia? língua estrangeira?), não um passo a menos.
- **"Adicionar todas as 619".** Passa do limite de 500 e ninguém imprime isso.
- **Caixas de marcar nos cartões + "Adicionar selecionadas".** São 12 toques de novo, mais um.
- **Mudar o tamanho da página** (12) ou trocar por rolagem infinita.
- **Mostrar o botão na tela inicial sem filtro.**
- **Repetir o botão no fim da página.** Um lugar só.
- **Pedir confirmação** ("Tem certeza?"). O "Desfazer" já cobre o engano sem custar toque.

---

## 2. Busca por assunto traz questões de outras áreas (T1, T3)

### O que acontece hoje

A busca acha a palavra em qualquer lugar do texto e ordena por prova, ano e número da questão (`server/store.mjs:242`). Como o número da questão no ENEM segue a ordem da prova, dentro de cada ano Linguagens vem antes de Ciências da natureza, que vem antes de Matemática. Por isso `#porcentagem` abre com uma questão de Linguagens.

Reproduzi a ordem no acervo local (só fontes abertas): `probabilidade` + Ensino médio tem 5 dos 24 primeiros fora de Matemática; `#porcentagem` tem 4 dos 12. Batem com o QA.

### Mudança mínima: ordenar, não filtrar

**Quando o assunto buscado é claramente de uma área, as questões dessa área vêm primeiro. As outras continuam no resultado, logo depois.** O total, as páginas e os filtros não mudam; nenhuma questão é escondida.

A regra, em uma frase: dentro do grupo de provas que já vem primeiro (hoje, o ENEM), se **pelo menos metade** das questões encontradas é de uma mesma área, essa área passa à frente; depois vem a ordem de hoje (ano mais novo, número da questão).

- Vale só quando há **texto ou hashtag na busca** e **nenhuma área escolhida** nos filtros. Com filtro de área, ou só com filtros (T2, T6), a ordem é a de hoje.
- Se nenhuma área chega à metade, **nada muda**. É o caso de assunto que atravessa áreas.

Conferido no site em 2026-12-07, somando as quatro áreas do ENEM em cada busca:

| Busca                          | Área na frente       | Parcela          | Muda? |
| ------------------------------ | -------------------- | ---------------- | ----- |
| `probabilidade` + Ensino médio | Matemática           | 61 de 86 (71%)   | sim   |
| `#porcentagem`                 | Matemática           | 81 de 122 (66%)  | sim   |
| `#energia`                     | Ciências da natureza | 234 de 339 (69%) | sim   |
| `#tecnologia`                  | Linguagens           | 141 de 352 (40%) | não   |
| `#meio-ambiente`               | Ciências humanas     | 160 de 379 (42%) | não   |

Por que "metade dentro do ENEM" e não "a área com mais questões no total": no site, `#porcentagem` tem 415 resultados e só 81 são de Matemática, porque os concursos trazem dezenas de disciplinas próprias. Contar no total nunca daria maioria, ou poria uma disciplina de concurso na frente do ENEM.

### O que o professor vê

Uma linha curta abaixo da contagem, só quando a ordem mudou, no lugar exato onde a dúvida nascia:

```
┌─────────────────────────────────────┐
│ [🔍 #porcentagem                  ] │
│ [≡ Filtros]            415 questões │
│                                     │
│ 415 questões encontradas            │
│ Primeiro as de Matemática. As de    │
│ outras áreas vêm depois.            │
│ ┌─────────────────────────────────┐ │
│ │ [Matemática]                    │ │
│ │ ENEM 2023 • Questão 157         │ │
│ │ ...                             │ │
│ │ Ver questão →     [+ Adicionar] │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ [Matemática]                    │ │
│ │ ENEM 2023 • Questão 161         │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

Texto exato: **Primeiro as de Matemática. As de outras áreas vêm depois.** (o nome da área é o de `areaName`: "Matemática", "Ciências da natureza", "Linguagens", "Ciências humanas").

A linha não é botão e não se toca. Quem quer **só** uma área continua usando "Área ou disciplina" nos filtros.

### O que muda no código

- `server/store.mjs:218-256` (`questions`): quando `terms.length` e não há `params.discipline`, uma consulta a mais, com o mesmo `clause` da contagem, agrupa por grupo de prova e área. Do primeiro grupo que tiver resultado, pega a área mais frequente; se ela tem metade ou mais desse grupo, entra no `ORDER BY` logo depois do `CASE` da prova: `…END, (discipline != ?), year DESC, …`. A resposta ganha um campo `lead` com a área (ou nada).
- `src/main.jsx:1644-1659`: se `result.lead` existe, mostra a linha, com o estilo de `.tag-note` que já está ali.

### Toques

- **T3:** 12 → **12**. As 5 de Matemática (ENEM 2023 Q157, Q161, Q167; 2022 Q163, Q167) passam a ser os 5 primeiros cartões; hoje são os cartões 3, 4, 5, 7 e 8. Some a leitura de 4 cartões de outras áreas, não some toque.
- **T1:** 25 → **24**, com uma ressalva. Os 12 primeiros cartões passam a ser todos de Matemática: ENEM 2023 Q138, Q141, Q143, Q160, Q168; 2022 Q137, Q141; 2021 Q142; 2020 Q142, Q157, Q178; 2019 Q159. Pela regra do roteiro ("na ordem em que aparecem, só as de Matemática que tratam de probabilidade, até 10"), as 10 saem da primeira página e o toque de "próxima página" some. Se o QA mantiver a lista fixa do ciclo 1, que termina em 2018 Q150 (14º cartão), a página 2 continua e a T1 fica em 25. Sugiro ao QA seguir a regra do roteiro e atualizar a lista de exemplo.
- **T4:** 20, sem mudança de contagem. `#energia` passa a abrir com Ciências da natureza, então as "5 primeiras" e as "2 que ainda não estavam" serão outras questões.

### O que NÃO fazer

- **Filtrar sozinho pela área** (aplicar "Matemática" por baixo dos panos): esconde resultado válido. Probabilidade em Ciências da natureza é questão de genética, e um professor de Biologia a quer.
- **Tirar do resultado as questões de outras áreas**, ou jogá-las para uma aba "Outras".
- **Botão "Só Matemática" na linha de aviso.** Seria um segundo jeito de filtrar área; depois da ordenação, nenhuma tarefa-âncora precisa dele.
- **Ordenar por "relevância"** (quantas vezes a palavra aparece): embaralha o ano e o número da questão, que é como o professor reconhece a prova, e muda a ordem de todas as buscas.
- **Menu "Ordenar por".** É um controle a mais para quem tem pouca intimidade com tecnologia.
- **Mexer nas hashtags ou nos rótulos de área.** São dos extratores. As três questões do ENEM 2023 com rótulo provavelmente trocado (Q93, Q96, Q109, "Ciências humanas") vão ficar atrás em `#energia` até o rótulo ser corrigido lá; a ordenação não conserta dado errado.
- **Aplicar a regra quando só há filtros** (T2, T6): a ordem da prova é a que o professor espera num simulado.
- **Filtro de série** (fricção 5): não está entre as três piores.

---

## 3. "Abrir" uma lista salva não mostra a lista, e a lista não tem data (T4)

### Mudança mínima

Duas peças na janela "Minhas listas":

1. **"Abrir" abre a lista.** Depois do toque, a janela fecha e a folha da lista aparece com as questões, igual ao que já acontece com o link recebido de um colega.
2. **Cada lista mostra quando foi salva**, ao lado do número de questões.

### Onde fica e textos exatos

```
┌─────────────────────────────────────┐
│ Minhas listas                     X │
│                                     │
│ Salvas no servidor e ligadas a este │
│ navegador: outro navegador ou       │
│ dispositivo não vê estas listas.    │
│                                     │
│ QA ciclo 2 - Energia      [Abrir →] │
│ 5 questões · salva ontem às 18:40   │
│ ─────────────────────────────────── │
│ Prova de Probabilidade    [Abrir →] │
│ 10 questões · salva hoje às 14:32   │
│ ─────────────────────────────────── │
│ Simulado ENEM - Ciências… [Abrir →] │
│ 12 questões · salva em 4 de dezembro│
└─────────────────────────────────────┘
```

| Quando foi salva    | Texto                                   |
| ------------------- | --------------------------------------- |
| No mesmo dia        | 5 questões · **salva hoje às 14:32**    |
| No dia anterior     | 5 questões · **salva ontem às 18:40**   |
| Antes disso         | 5 questões · **salva em 4 de dezembro** |
| Lista com 1 questão | 1 questão · salva hoje às 14:32         |

A data é a do último "Salvar lista" (`updatedAt`), no horário do celular. A ordem das listas não muda: a mais recente já vem primeiro (`server/store.mjs`, `lists`).

Aviso depois de abrir, no lugar de "Lista carregada.": **Lista aberta: QA ciclo 2 - Energia · 5 questões** (mesmo formato de "Lista recebida: …").

### O que acontece ao tocar em "Abrir"

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │
│ │ ✓ Lista aberta: QA ciclo 2 -    │ │
│ │   Energia · 5 questões          │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Sua próxima lista           [5]   X │
│ TÍTULO DA LISTA                     │
│ [ QA ciclo 2 - Energia            ] │
│ ≡ Cabeçalho e instruções          > │
│ ┌─────────────────────────────────┐ │
│ │ 01 Ciências da natureza       X │ │
│ │ ENEM 2023 · Questão 102  [↑][↓] │ │
│ └─────────────────────────────────┘ │
│ ...                                 │
├─────────────────────────────────────┤
│ [ 🖨 Visualizar e imprimir        →] │
│ [ 💾 Salvar lista ][ ➤ Enviar para ] │
│                    [   um colega   ] │
└─────────────────────────────────────┘
```

(O aviso no topo e o rodapé com três botões são da proposta 4.)

### O que reaproveita

- `setListOpen(true)` no toque de "Abrir" (`src/main.jsx:2173-2179`): uma linha, a mesma que `openReceived` já usa (`src/main.jsx:1237`).
- `item.updatedAt`: o servidor já grava e já devolve em cada lista (`server/store.mjs`, `saveList`). Nenhuma mudança no servidor.
- `plural` para "1 questão / 5 questões" (hoje a linha diz "1 questões") e o `<small>` de `.saved-row` (`src/style.css:905`).
- `Intl.DateTimeFormat("pt-BR")` do navegador; nenhuma biblioteca.

### Toques

Pelo roteiro da T4: chip (1) + 5 questões (5) + "Ver lista" (1) + título (1) + "Salvar lista" (1) + aba "Listas" (1) + "Abrir" (1) + ~~"Ver lista" (1)~~ + remover 2 (2) + "Fechar lista" (1) + chip (1) + 2 questões (2) + "Ver lista" (1) + "Salvar lista" (1) = **19**, contra 20.

A data não tira toque: tira a dúvida "qual destas é a de ontem?" quando há mais de uma lista.

### O que NÃO fazer

- **Apagar lista salva** (fricção 6): pedido legítimo, mas não está entre as três piores; fica para o ciclo 3.
- **Renomear, duplicar, ordenar ou buscar** em "Minhas listas".
- **"Há 3 horas", "há 2 dias".** Hoje, ontem e a data são mais claros para quem procura "a de ontem".
- **Mostrar data de criação e de alteração.** Uma data só.
- **Perguntar "Trocar a lista em andamento?" ao abrir.** Hoje "Abrir" não pergunta, e o rascunho de quem salvou já está no servidor. Mudar isso é outra discussão.
- **Prévia das questões dentro de "Minhas listas".** Abrir já mostra.

---

## 4. "Enviar para um colega" fora da tela e aviso em cima de "Salvar lista" (T5, T4)

São duas fricções no mesmo pedaço de tela (o rodapé da folha da lista), e a segunda precisa ser resolvida junto com a primeira: se os botões sobem para o rodapé fixo e o aviso continua onde está, ele passa a cobrir "Visualizar e imprimir".

### 4a. Mudança mínima: os dois botões sobem para o rodapé fixo

"Salvar lista" e "Enviar para um colega" saem da parte que rola e entram no rodapé fixo, numa linha só, logo abaixo de "Visualizar e imprimir". Com isso as três ações que fecham uma tarefa (imprimir, salvar, enviar) ficam sempre à vista, com 3 ou com 45 questões.

Para o rodapé não crescer demais, a linha "12 questões · 2 áreas de conhecimento" sai dele e vai para a parte que rola, acima de "Guardar em arquivo". O número de questões continua no topo da folha (o selo "12").

```
┌─────────────────────────────────────┐
│ Sua próxima lista          [12]   X │
│ TÍTULO DA LISTA                     │
│ [ Lista grande                    ] │
│ ≡ Cabeçalho e instruções ✓        > │
│ ┌─────────────────────────────────┐ │
│ │ 01 Linguagens                 X │ │
│ │ ENEM 2023 · Questão 10   [↑][↓] │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ 02 Linguagens                 X │ │
│ │ ENEM 2023 · Questão 15   [↑][↓] │ │
│ └─────────────────────────────────┘ │
│ ... (rola)                          │
├─────────────────────────────────────┤
│ [ 🖨 Visualizar e imprimir        →] │
│ [ 💾 Salvar lista ][ ➤ Enviar para ] │
│                    [   um colega   ] │
└─────────────────────────────────────┘
   rolando até o fim, abaixo do rodapé:
┌─────────────────────────────────────┐
│ 12 questões  2 áreas de conhecimento│
│  ⬇ Guardar em arquivo  ⬆ Abrir arquivo│
│     • Rascunho salvo neste navegador │
│          Criar outra lista          │
└─────────────────────────────────────┘
```

- Textos dos botões: **Salvar lista** e **Enviar para um colega**, sem mudança. Se "Enviar para um colega" não couber em uma linha na metade da largura (cerca de 165px), quebra em duas linhas dentro do botão; os dois botões ficam com a mesma altura. Não encurtar o texto.
- Ao tocar: exatamente o que cada um faz hoje (`save` e `sendToColleague`).
- Vale só no celular (`@media (max-width: 820px)`, onde o rodapé já é fixo). No computador a coluna da lista fica como está.

### 4b. Mudança mínima: com a lista aberta, o aviso aparece no topo

O aviso roxo ("Adicionada · 3 na lista", "Link copiado…", "Lista recebida…", "Lista salva no servidor.") hoje fica a 76px do fundo da tela, que é onde estão os botões da folha da lista. **Com a folha da lista aberta, o aviso passa a aparecer no topo da tela**, na faixa acima da folha (onde só se vê o fundo escurecido). Não cobre botão nenhum. Com a folha fechada, fica onde está hoje, acima da barra "Ver lista".

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │
│ │ ✓ Link copiado. Cole na conversa│ │
│ │   com seu colega.               │ │
│ └─────────────────────────────────┘ │
│        (fundo escurecido)           │
├─────────────────────────────────────┤
│ Sua próxima lista           [3]   X │
│ [ Lista para colega               ] │
│ ...                                 │
├─────────────────────────────────────┤
│ [ 🖨 Visualizar e imprimir        →] │
│ [ 💾 Salvar lista ][ ➤ Enviar para ] │
│                    [   um colega   ] │
└─────────────────────────────────────┘
```

Os textos dos avisos não mudam, nem o tempo na tela (3,5 s; 6 s quando há "Desfazer").

### O que reaproveita

- `.builder-cta` já é `position: sticky; bottom: 0` no celular (`src/style.css:2623-2630`). Os dois `save-button` mudam de `.builder-bottom` para dentro dela (`src/main.jsx:1944-1985`), numa linha com `display: flex`; a `.summary` faz o caminho inverso.
- `.toast` (`src/style.css:742`, `1701-1703`): uma classe a mais quando `listOpen` é verdadeiro, que troca `bottom` por `top: calc(12px + env(safe-area-inset-top))`, dentro do mesmo `@media`.
- Nenhum componente, texto ou cor novos.

### Toques

- **T5:** chip (1) + 3 questões (3) + "Ver lista" (1) + título (1) + "Enviar para um colega" (1) + "Copiar link" (1) = **8**, igual. O que muda é que o botão está na tela com qualquer tamanho de lista: zero rolagem para achá-lo (hoje, com 12 questões, ele está a 1.778px do topo). Em celular com compartilhar nativo, 7.
- **T4:** 19 (com a proposta 3). "Salvar lista" fica à vista sem rolar e sem esperar o aviso sair.

### O que NÃO fazer

- **Repetir "Enviar para um colega" na prévia de impressão.** Um lugar só, como no ciclo 1.
- **Trocar os textos por ícones** para caber: a persona não adivinha ícone.
- **Encurtar para "Enviar".** Enviar o quê, para onde? O texto inteiro é o que tira a dúvida.
- **Subir também "Guardar em arquivo", "Abrir arquivo" e "Criar outra lista".** Nenhuma tarefa-âncora passa por eles; ficam na parte que rola.
- **Botão flutuante redondo** de compartilhar.
- **Encolher ou esconder o rodapé ao rolar.** É animação, e o botão sumiria de novo.
- **Tirar os avisos**, encurtar o tempo ou deixá-los transparentes. Eles confirmam o que aconteceu; só estavam no lugar errado.
- **Fila de avisos, aviso que se arrasta para fechar.**
- **Levar o cabeçalho no link** (N2): registrado pelo QA como dúvida, não como erro; fica de fora.

---

## Placar esperado

| Tarefa                                | Hoje | Proposta | De onde vem                                   |
| ------------------------------------- | ---- | -------- | --------------------------------------------- |
| T1 Prova de 10 questões com cabeçalho | 25   | 24       | Proposta 2 (25 se o QA mantiver a lista fixa) |
| T2 Simulado do ENEM de uma área       | 22   | 11       | Proposta 1                                    |
| T3 Lista com gabarito no final        | 12   | 12       | Proposta 2 tira leitura, não toque            |
| T4 Reabrir lista e trocar 2 questões  | 20   | 19       | Proposta 3                                    |
| T5 Mandar a lista para um colega      | 8    | 8        | Proposta 4 tira rolagem, não toque            |
| T6 Achar por figura e por ano         | 9    | 9        | Sem mudança                                   |

## Ordem sugerida

1. **Proposta 3** (Abrir + data): duas linhas de comportamento e uma de texto, só no app.
2. **Proposta 4** (rodapé + aviso): só CSS e a troca de lugar de dois botões. As duas metades vão no mesmo PR.
3. **Proposta 1** (adicionar a página): só no app; é o maior ganho de toques.
4. **Proposta 2** (ordenação): a única que mexe no servidor; pede teste de busca com e sem maioria de área.

## Não verificado

- Tempo da consulta a mais da proposta 2 no servidor de produção (1 vCPU), principalmente em buscas com milhares de resultados (`#tecnologia`, 3.652).
- As parcelas da tabela da proposta 2 somam só as quatro áreas do ENEM consultadas pela busca pública; não li o acervo de produção. O acervo local tem 3.723 questões (só fontes abertas), contra 21.181 no site.
- Se ENEM 2023 Q141, Q160 e 2020 Q178 tratam de probabilidade (define se a T1 fecha em 24).
- Largura real de "Enviar para um colega" em meia linha e altura final do rodapé fixo (estimativa: cerca de 120px, contra 95px hoje).
- Altura da faixa livre acima da folha da lista em telas menores que 844px: o aviso no topo precisa caber nela sem cobrir o "X" da folha.
- Horário mostrado em "salva hoje às…" quando o relógio do celular está errado.
