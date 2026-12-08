# Proposta do ciclo 6

- Data: 2026-12-08. Base: [ciclo-5.md](ciclo-5.md), fim do [placar](../placar.md), código em `main` (`f51950d`).
- Escrita lendo o código, sem abrir o site: nada aqui foi medido. As linhas citadas são as de hoje.
- Escopo dado pelo orquestrador: só as três fricções abaixo.

## Resumo

| #   | Fricção                                         | Proposta                                                                | Código                             | O que tira                                                                 |
| --- | ----------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------- |
| (a) | T6: filtro de figura não chega na disciplina    | Linha "Ver só as de:" com um botão por área também quando só há filtros | `src/main.jsx`, 2 trechos; sem CSS | 2 toques para chegar em Matemática (3 → 1); 0 no placar como é medido hoje |
| (b) | T1: botão da turma lembrada parece campo pronto | A última turma usada já vem marcada                                     | `src/main.jsx`, 1 linha; sem CSS   | 1 dúvida; 1 toque para quem repete a turma (o roteiro digita, fica em 6)   |
| (c) | Provas guardadas sozinhas se acumulam em Listas | **Não mudar.** Já resolvida no #172, depois da rodada do ciclo 5        | —                                  | —                                                                          |

Nenhuma das três mexe no placar como o roteiro mede hoje. (a) e (b) tiram dúvida e toques de caminhos que o roteiro contorna; digo isso em cada uma.

---

## (a) T6: o filtro de figura não chega na disciplina

### Onde está

- `src/main.jsx:1950-1966`: a linha "Primeiro as de … Ver só as de:" só aparece quando o servidor manda `result.lead`, e ele só manda quando há texto na busca (`server/store.mjs:250`).
- `src/main.jsx:1967-1979`: a linha "Só as de … / Ver todas as áreas" só aparece com área escolhida **e** texto na busca.
- `src/main.jsx:1036`: a tela já pede ao servidor as áreas que sobram com os filtros ligados (`stats.disciplines`). É a mesma conta que alimenta o seletor de área.
- Estilo já existe: `.lead-note` em `src/style.css:1223-1240`, com botões de 44 px no celular (`src/style.css:2929-2932`).

A proposta 3 do ciclo 4 pedia isso com mudança no servidor e não entrou. Esta versão não toca no servidor: usa `stats.disciplines`, que já chega filtrado.

### O que muda

Quando há filtro ligado, nenhuma área escolhida, nenhum texto na busca, e sobram duas ou mais das quatro áreas da educação básica (`BASIC`, `src/main.jsx:760`), a tela mostra a mesma linha, só com os botões.

1. Em `1950-1966`, um segundo caso: sem `result.lead`, com `activeFilters > 0`, `!discipline`, `!query.trim()` e pelo menos duas áreas de `stats.disciplines` dentro de `BASIC`. Texto "Ver só as de:" e um botão por área, na ordem em que o servidor manda (alfabética). O toque faz o mesmo que hoje: `setDiscipline(id); setPage(1)`.
2. Em `1967`, a condição passa de `discipline && query.trim()` para `discipline && (query.trim() || activeFilters > 1)`, para a pessoa ter como voltar com um toque.

Não muda: a ordem dos cartões, o servidor, o CSS, a tela inicial sem filtro.

### Na tela (390x844)

2019 + "Só questões com figura", depois de "Ver 146 questões":

```
┌─────────────────────────────────────┐
│ 146 encontradas          … no acervo│
│ Ver só as de:                       │
│ [Ciências da natureza] [Ciências    │
│  humanas] [Linguagens] [Matemática] │
│ Assuntos e hashtags sugeridos…      │
│ [+ Adicionar as 12 desta página]    │
│ ┌─────────────────────────────────┐ │
│ │ Linguagens          Com figura  │ │
│ │ ENEM 2019 · Questão 6           │ │
```

Depois de tocar em "Matemática":

```
│ 37 encontradas           … no acervo│
│ Só as de Matemática.                │
│ [Ver todas as áreas]                │
│ ┌─────────────────────────────────┐ │
│ │ Matemática          Com figura  │ │
```

Custo de espaço: a linha ocupa duas ou três fileiras de botões de 44 px (cerca de 100 a 150 px); o primeiro cartão desce esse tanto. Não medi.

### Rótulos exatos

| Situação                                      | Texto                                                               |
| --------------------------------------------- | ------------------------------------------------------------------- |
| Só filtros, sem área, 2 a 4 áreas básicas     | **Ver só as de:** + botões com o nome da área igual ao do cartão    |
| Área escolhida, com texto ou com outro filtro | **Só as de Matemática.** + botão **Ver todas as áreas** (como hoje) |
| Texto na busca com área dominante             | Sem mudança: "Primeiro as de Matemática. Ver só as de:" + botões    |

### Toques e dúvidas

- Chegar em Matemática com figura: hoje 3 toques (Filtros, seletor de área, "Ver N"); com a linha, **1**.
- **T6 como o QA mede: 9 → 9.** O roteiro abre "o último cartão" desde o ciclo 3, porque não há Matemática na primeira página. Pelo passo 4 à risca ("primeiro cartão de Ciências da natureza ou Matemática"): 12 → **10**. Para o ganho aparecer no placar, a rejogada precisa seguir o passo 4 pela linha, com a mudança anotada.
- Dúvida que sai: "cadê as de Matemática?" numa primeira página só de Linguagens e Ciências humanas.

### Efeitos colaterais

- **T2**: escolhe área e prova nos filtros, então passa a ver "Só as de Ciências da natureza. [Ver todas as áreas]" acima dos cartões. Uma linha a mais, nenhum toque.
- **Concursos**: com filtro que só deixa áreas fora de `BASIC` (órgão, cargo), a linha não aparece. Se sobrarem áreas básicas e outras, aparecem só as básicas; as demais seguem no seletor de área.
- Se `stats` falhar ou atrasar, a linha não aparece e a tela fica como hoje.

### Vale a mudança?

Vale, com ressalva: é a única das três que tira toque de um caminho real, mas não mexe no número do placar enquanto o roteiro não seguir o passo 4. Se o hub só quer o que muda o placar medido, esta não muda.

---

## (b) T1: o botão da turma lembrada parece um campo já preenchido

### Onde está

- `src/main.jsx:1385`: a janela "Montar prova para mim" abre com `className: ""`, ou seja, nenhuma turma marcada.
- `src/main.jsx:2748-2769`: os botões das turmas lembradas (`choice-row`, `aria-pressed`).
- `src/main.jsx:2770-2784`: o campo "Outra turma".
- `src/style.css:1279-1298`: `.choice-row button` tem `flex: 1`, 48 px de altura, borda e fundo branco. Com uma turma só, o botão ocupa a largura toda e fica com a forma do campo de baixo; o texto centralizado é a única diferença.

Hoje, quem lê a caixa "2º B" como "já está posta" e monta sem tocar sai sem turma. A folha avisa ("falta a turma", `src/main.jsx:2219-2229`), mas a prévia imprime sem a linha da turma (`src/main.jsx:2998`).

### O que muda

A última turma usada já vem marcada. Uma linha:

- `src/main.jsx:1385`: `className: ""` → `className: recentClasses()[0] || ""`.

A tela passa a dizer a verdade que a pessoa já lia nela. O botão marcado usa o estado que já existe (`aria-pressed="true"`: borda roxa, fundo lilás, negrito, `src/style.css:1293-1298`), igual às fileiras "Nível de ensino" e "Quantas questões", que sempre têm um marcado, e à linha "Prof. … · Escola …", que já vem lembrada. Sem CSS novo.

O resto continua como está: tocar na turma marcada desmarca; tocar em outra troca; digitar em "Outra turma" desmarca o botão e vale o digitado.

### Na tela (390x844)

Segunda prova, janela "Montar prova para mim", parte de baixo:

```
│ Para o cabeçalho da prova           │
│ Prof. Teste · Escola Estadual  Mudar│
│ Turma                               │
│ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │
│ ┃              2º B               ┃ │  ← marcado (lilás, negrito)
│ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛ │
│ Outra turma                         │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│ [         Montar prova            ] │
```

### Rótulos exatos

Nenhum texto novo. Ficam: **Turma** (acima dos botões), o nome da turma em cada botão, **Outra turma** (acima do campo); na primeira prova, sem turma lembrada, o campo segue como **Turma**.

### Toques e dúvidas

- Dúvida que sai: "a turma já está posta?". Passa a estar, e aparece como marcada.
- Segunda prova para a mesma turma: 6 → **5** (sai o toque na turma).
- **T1 como o roteiro mede: 6 → 6**, porque o roteiro digita uma turma nova em "Outra turma". Primeira prova: 8 → 8.
- Sai também o caso "prova impressa sem turma" para quem não toca em nada.

### Risco

Troca um erro por outro: quem monta para outra turma e não olha o bloco imprime com a turma anterior, e a folha diz "preenchido". Hoje esse mesmo descuido imprime sem turma, com o aviso "falta a turma". Turma errada no papel é pior que turma em branco. Julgo que compensa porque a turma marcada fica visível na janela e sai escrita na prévia, mas é decisão do hub.

Alternativa sem esse risco, se o hub preferir: não marcar nada e só tirar a forma de campo (`.choice-row` das turmas com botões do tamanho do texto, em vez de `flex: 1`). Tira a mesma dúvida pela aparência, não tira toque, e mantém o "falta a turma". É uma regra de CSS e uma classe a mais.

### Vale a mudança?

Vale: uma linha, e a tela deixa de sugerir uma coisa que não é verdade. Não testado: o que o QA deixou em "não verificado" no ciclo 5 (montar sem turma, botão da turma lembrada) continua sem verificação.

---

## (c) Provas guardadas sozinhas se acumulam em "Listas"

### Recomendo não mudar nada

A fricção foi vista na rodada do ciclo 5 e corrigida logo depois, no #172 (`57f8a50`), que o QA não mediu:

- `src/main.jsx:1395-1405` (`keepAuto`): o site guarda só as 3 últimas provas montadas neste aparelho e apaga as mais antigas no servidor. Lista salva pelo botão não entra na conta (`saveByHand`, `1406-1415`).
- `src/main.jsx:2584-2589`: "Minhas listas" explica: "O site guarda sozinho as 3 últimas provas montadas; as mais antigas saem. As que você salvou pelo botão ficam."
- `src/main.jsx:2626-2627`: cada uma vem marcada com "· guardada sozinha pelo site".

Com isso o acúmulo tem teto de 3, e apagar à mão (3 toques, `2595-2634`) deixou de ser tarefa: quem não apaga nada nunca passa de 3. Baixar de 3 para 2 toques por lista, ou pôr um "Apagar as guardadas pelo site", seria mexer num caminho que ninguém mais precisa percorrer, e a pergunta "Apagar esta lista? Ela não volta." protege listas que não voltam. Pela regra de corte, fica de fora.

### O que falta

Só conferir. Na rejogada do ciclo 6, o QA monta 4 provas seguidas pela prévia e olha "Listas": devem estar 3, com a frase e a marca. Limite conhecido, lido no código: a conta das 3 fica neste aparelho (`localStorage`); se o navegador for limpo, as guardadas antes disso deixam de ser contadas e ficam como listas comuns.

---

## Placar esperado

| Tarefa            | Hoje | Proposto | Nota                                          |
| ----------------- | ---- | -------- | --------------------------------------------- |
| T1 primeira prova | 8    | 8        | Sem mudança                                   |
| T1 segunda prova  | 6    | 6        | 5 se o roteiro passar a usar a turma lembrada |
| T2                | 11   | 11       | Uma linha a mais na tela, por (a)             |
| T3, T4, T5        | —    | —        | Sem mudança                                   |
| T6                | 9    | 9        | 12 → 10 pelo passo 4 à risca                  |

## Não verificado

- Tudo: proposta feita pela leitura do código, sem rodada.
- Quantas áreas `stats.disciplines` devolve para 2019 + figura. O ciclo 4 leu quatro (Linguagens 27, Ciências humanas 25, Ciências da natureza 50, Matemática 37) na busca pública em 2026-12-07.
- Altura real da linha de botões de (a) em 390 px.
- Aparência do botão de turma marcado com uma, duas e quatro turmas lembradas.
