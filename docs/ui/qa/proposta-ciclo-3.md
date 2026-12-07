# Proposta do designer — Ciclo 3

- Data: 2026-12-07. Responde às três piores fricções que sobraram em [ciclo-2.md](ciclo-2.md), pela regra de corte do [estatuto](../ESTATUTO.md).
- Base: `main` em `6e25a3a`, lendo `src/main.jsx`, `src/style.css`, `server/store.mjs` e `data/bank.json` (21.661 questões). Nada em `src/` nem em `server/` foi alterado.
- Os esboços têm 39 colunas: cada coluna vale 10px de uma tela de 390px. São de posição, não de medida.
- Nada aqui foi implementado nem testado. O que depende de medida real está em "Não verificado".

## Resumo

| #   | Fricção                                       | Mudança mínima                                                                                                  | Toques (roteiro)                                  |
| --- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| 1   | T1: 10 toques de "Adicionar" e 5 de cabeçalho | Professor(a) e escola ficam lembrados no aparelho para a próxima lista. Nos 10 de "Adicionar", nada novo no app | T1: 24 na aba limpa; 22 a partir da segunda lista |
| 2   | Outras áreas longe depois da ordenação        | A linha "Primeiro as de…" ganha botões das outras áreas; um toque mostra só aquela área, outro volta            | Nenhuma âncora muda. Chegar à outra área: 4 → 1   |
| 3   | T1: não há filtro de série                    | O acervo não tem série. A legenda do filtro passa a dizer isso; o nível vira três botões no lugar da caixa      | T1: 24 → 23                                       |

---

## 1. Prova de 10 questões: 10 toques de "Adicionar" e 5 de cabeçalho (T1)

### Onde estão os 24 toques

| Passo do roteiro                                 | Toques |
| ------------------------------------------------ | ------ |
| Busca `probabilidade`                            | 1      |
| Filtros, nível (caixa de seleção), "Ver N"       | 4      |
| "Adicionar" em 10 cartões                        | 10     |
| "Ver lista", título                              | 2      |
| Cabeçalho: abrir, 3 campos, "Concluir"           | 5      |
| "Visualizar e imprimir", "Imprimir / salvar PDF" | 2      |

### 1a. Mudança mínima: professor(a) e escola lembrados

Hoje toda lista nova nasce com o cabeçalho vazio (`empty()`, `src/main.jsx:531`), e o professor digita o próprio nome e o da escola em toda prova. A mudança: **o último "Professor(a)" e a última "Escola" digitados ficam guardados no aparelho e já vêm preenchidos na próxima lista.**

- **Turma não é lembrada.** Ela muda de uma prova para a outra, e uma turma errada impressa é erro pior que um campo vazio.
- Vale para lista nova ("Criar outra lista"), para a primeira lista depois de limpar o rascunho e para lista recebida por link (que chega sem cabeçalho). Lista aberta de "Minhas listas" ou de arquivo mantém o cabeçalho com que foi salva.
- Fica só neste navegador, como o rascunho. Nada vai para o servidor.

### Onde fica e texto exato

Na janela "Cabeçalho e instruções", a frase de abertura ganha uma segunda frase. Nada mais muda na janela.

```
┌─────────────────────────────────────┐
│ Uma lista com a sua cara          X │
│                                     │
│ Essas informações aparecem na       │
│ versão impressa. Professor(a) e     │
│ escola ficam guardados neste        │
│ aparelho para a próxima lista.      │
│                                     │
│ Professor(a)                        │
│ [ Prof. Teste                     ] │
│ Escola                              │
│ [ Escola Estadual Modelo          ] │
│ Turma                               │
│ [                                 ] │
│ Instruções                          │
│ [ Leia as questões com atenção…   ] │
│                                     │
│ [            Concluir             ] │
└─────────────────────────────────────┘
```

Texto exato: **Essas informações aparecem na versão impressa. Professor(a) e escola ficam guardados neste aparelho para a próxima lista.**

Na folha da lista, a linha "Cabeçalho e instruções" já mostra "✓ preenchido" quando há professor, escola ou turma (`src/main.jsx:1918-1921`). Numa lista nova com nome e escola lembrados, o selo passa a dizer **falta a turma** (sem o ✓) em vez de "✓ preenchido", para a pessoa não imprimir sem turma por achar que está tudo pronto. Com a turma preenchida, volta a "✓ preenchido".

```
┌─────────────────────────────────────┐
│ Sua próxima lista           [0]   X │
│ TÍTULO DA LISTA                     │
│ [ Minha lista de exercícios       ] │
│ ≡ Cabeçalho e instruções            │
│   [falta a turma]                 > │
│ ...                                 │
└─────────────────────────────────────┘
```

### O que acontece

1. Ao digitar em "Professor(a)" ou "Escola", o app guarda os dois valores no aparelho (uma chave nova no `localStorage`, ao lado de `lista-livre-draft`).
2. `empty()` passa a ler essa chave. Como `empty()` já é a origem de toda lista nova (`src/main.jsx:770`, `1231`, `2313`, `2324`), não há outro ponto a mexer.
3. Apagar o nome no campo apaga também o que estava guardado.

### 1b. Os 10 toques de "Adicionar": nada novo no app

O botão em massa põe a página inteira (12) e a prova pede 10. O caminho que já existe é **"Adicionar as 12 desta página" (1) + remover 2 na folha da lista (2) = 3 toques no lugar de 10.** O QA anotou esse caminho no ciclo 2 e não o mediu.

Esse caminho só vale quando o professor aceita as 12 primeiras como ponto de partida. O roteiro da T1 pede outra coisa: escolher, cartão por cartão, "só as de Matemática que tratam de probabilidade". Cada escolha dessas é uma decisão do professor, e um toque por decisão é o custo certo. Por isso não proponho "adicionar as N primeiras": seria um controle novo (quantas?) para pular justamente a leitura que a tarefa pede.

O que cabe ao QA decidir, sem mudança no app: medir a T1 também pelo caminho "12 e tira 2", como nota à parte. Pela minha conta daria 17 toques.

### Toques

- **T1 na aba limpa (como o roteiro mede):** **24**, sem mudança. O cabeçalho lembrado não aparece numa aba sem histórico.
- **T1 a partir da segunda lista no mesmo aparelho:** abrir (1) + turma (1) + "Concluir" (1) = 3 toques de cabeçalho no lugar de 5. Total **22**.
- Para o ganho entrar no placar, o QA precisaria de uma revalidação fixa nova: "depois da T1, tocar em 'Criar outra lista' e conferir que professor(a) e escola já vêm preenchidos e a turma, não".
- Somando a proposta 3 (nível em botões, 1 toque a menos): 23 na aba limpa e 21 na segunda lista.

### O que reaproveita

- `empty()` e o `localStorage` do rascunho (`src/main.jsx:531-539`, `1035`).
- O selo `✓ preenchido` da folha da lista, com um segundo texto.
- A frase `<p>` que já abre a janela (`src/main.jsx:2191`).

### O que NÃO fazer

- **"Adicionar as N primeiras"**, campo de quantidade ou botão "Adicionar 10".
- **Lembrar a turma**, ou uma lista de turmas para escolher.
- **Lembrar as instruções.** Elas já vêm com um texto padrão; nenhuma tarefa mexe nelas.
- **Tela de "Meus dados" ou "Perfil"**, conta ou login. O dado é lembrado onde já é digitado.
- **Levar o cabeçalho para a tela principal da lista** (três campos sempre abertos): tira 2 toques e empurra as questões para fora da tela em toda lista.
- **Perguntar "Usar o mesmo cabeçalho?"** a cada lista nova. É um toque para confirmar o que quase sempre é sim.
- **Título sugerido pela busca** ("Prova de probabilidade"): adivinha, e erra quando a lista mistura assuntos.
- **Guardar o cabeçalho no servidor.** Na demonstração as listas somem em 72 h e são por navegador.

---

## 2. Outras áreas longe e sem atalho depois da ordenação (N1 do ciclo 2)

### Reavaliação do corte do ciclo 2

No ciclo 2 cortei o botão "Só Matemática" porque, com Matemática na frente, quem quer Matemática já está servido. Isso continua valendo. O que o dado novo mostra é o outro lado: **quem ficou desassistido é quem quer a área que não é a dominante.** Em `#energia` o site tem hoje 579 questões, 246 de Ciências da natureza; as 46 de Ciências humanas existem, mas a primeira aparece na página 10 de 49, e chegar a elas pelo filtro custa 4 toques.

Então o mínimo não é "Só [área dominante]". São **botões das outras áreas**, no lugar onde a tela já avisa que elas "vêm depois".

### Mudança mínima

A linha de aviso ganha, logo abaixo, um botão para cada uma das outras áreas do mesmo grupo de prova (no ENEM, no máximo três). Tocar num botão mostra só as questões daquela área. Enquanto a área estiver escolhida, a linha vira um aviso com um botão para voltar.

### Onde fica e textos exatos

Com a ordenação aplicada (hoje a linha não tocável):

```
┌─────────────────────────────────────┐
│ [🔍 #energia                      ] │
│ [≡ Filtros]            579 questões │
│                                     │
│ 579 questões encontradas            │
│ Primeiro as de Ciências da natureza.│
│ Ver só as de:                       │
│ [Ciências humanas]  [Matemática]    │
│ [Linguagens]                        │
│ ┌─────────────────────────────────┐ │
│ │ + Adicionar as 12 desta página  │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ [Ciências da natureza]          │ │
│ │ ENEM 2023 • Questão 102         │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

Depois de tocar em "Ciências humanas":

```
┌─────────────────────────────────────┐
│ [🔍 #energia                      ] │
│ [≡ Filtros 1]           46 questões │
│                                     │
│ 46 questões encontradas             │
│ Só as de Ciências humanas.          │
│ [Ver todas as áreas]                │
│ ┌─────────────────────────────────┐ │
│ │ + Adicionar as 12 desta página  │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ [Ciências humanas]              │ │
│ │ ENEM 2023 • Questão 62          │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

| Onde                                            | Texto                                                                                    |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Linha, com a ordenação aplicada                 | **Primeiro as de Ciências da natureza. Ver só as de:**                                   |
| Botões                                          | O nome da área, igual ao do cartão: **Ciências humanas**, **Matemática**, **Linguagens** |
| Linha, com uma área escolhida e busca por texto | **Só as de Ciências humanas.**                                                           |
| Botão de volta                                  | **Ver todas as áreas**                                                                   |

A frase "As de outras áreas vêm depois." sai: os botões dizem a mesma coisa e ainda levam até lá.

### O que acontece ao tocar

1. **Num botão de área:** é o mesmo que escolher a área em "Filtros → Área ou disciplina". A lista volta para a página 1 só com aquela área, o número ao lado de "Filtros" sobe 1 e o total muda (579 → 46). A busca continua a mesma.
2. **Em "Ver todas as áreas":** tira o filtro de área. Volta a tela anterior, com a área dominante na frente e os botões.
3. Os botões aparecem na ordem de quantidade: a área com mais questões primeiro.
4. Se a busca não tem área dominante (`#tecnologia`, `#meio-ambiente`), nada aparece, como hoje: ali as áreas já vêm misturadas desde a primeira página.

### O que muda no código

- `server/store.mjs:246-262`: a consulta que elege a área dominante já devolve todas as áreas do primeiro grupo, com contagem (`first`). A resposta passa a levar também as outras, até três, na ordem em que já estão: um campo `others` ao lado de `lead`. Nenhuma consulta nova.
- `src/main.jsx:1674-1679`: a linha `lead-note` ganha os botões, cada um chamando `setDiscipline(id)` e `setPage(1)`. Quando há `discipline` e texto na busca, mostra "Só as de …" com o botão que chama `setDiscipline("")`.
- Estilo: os botões usam o dos chips de "Explore conexões" (`.suggestions button`, `src/style.css:279`), com 44px de altura. Nenhum estilo novo.

### Toques

- **Nenhuma tarefa-âncora muda de contagem.** A T4 aceita qualquer área e a T1 e a T3 querem a dominante.
- O caso que o QA descreveu (professor de Geografia em `#energia`): chip (1) + "Ciências humanas" (1) = 2 toques até o primeiro cartão da área. Hoje são 5 (chip, Filtros, abrir o seletor de área, escolher, "Ver N") ou nove trocas de página.
- Voltar: 1 toque em "Ver todas as áreas". Hoje, 4.

Pela regra de corte, isto entra como **conserto de dúvida criada pelo próprio ciclo**: a linha diz "vêm depois" e não diz como chegar. Não entra como ganho de placar.

### O que NÃO fazer

- **Desfazer a ordenação do ciclo 2**, ou afrouxar a regra da metade. Ela tirou a mistura de áreas da T1 e da T3.
- **Botão "Só Ciências da natureza"** (a dominante). Continua cortado: essas já são as primeiras.
- **Abas por área** acima dos resultados em toda busca. Só há o que escolher quando existe área dominante.
- **Contagem dentro do botão** ("Ciências humanas 46"). A conta que elege a dominante é só do primeiro grupo de prova; o filtro vale para todas as provas, e os dois números não batem.
- **"Pular para a página 10"** ou âncora "ir para as outras áreas". O número da página não quer dizer nada para o professor.
- **Botões para disciplinas de concurso** (dezenas). Só as áreas do grupo de prova que vem primeiro, no máximo três.
- **Menu "Ordenar por".**
- **Aplicar isto quando só há filtros, sem texto** (fricção 5 do QA, figura + ano): é outra fricção, fora das três.

---

## 3. Não há filtro de série, só de nível (T1)

### O que o acervo tem

Conferi `data/bank.json` (21.661 questões) e `server/store.mjs`:

- **Não existe campo de série.** Cada questão tem `level` com três valores: `medio` (7.335), `superior` (14.154) e `fundamental` (172). O `exam` traz banca, órgão, nome, edição, cargo, aplicação, nível, caderno e curso; nenhum deles é série.
- `exam.nivel` repete o nível com outras palavras (`medio`, `superior`, `ensino-medio`, `ensino-fundamental`).
- A palavra "série" só aparece em 32 questões, no nome de um cargo de concurso ("Professor para Séries Iniciais"). Não é a série da questão.
- O mais perto que existe: o vestibular seriado da UPE, "SSA 1" (94 questões) e "SSA 2" (51), feitos ao fim do 1º e do 2º ano. São 145 questões, 0,7% do acervo.
- ENEM, Fuvest, Unicamp e os outros vestibulares cobrem o ensino médio inteiro, sem dizer de que ano é cada questão. O ENCCEJA separa fundamental e médio, não série.

Conclusão: **um filtro de série não pode ser feito com o dado que existe.** Um filtro "1º ano / 2º ano / 3º ano" teria de ser inventado por palpite, e 99% do acervo ficaria sem resposta. Classificar questão por série é trabalho dos extratores e do `STRATEGY.md`, não deste ciclo.

### Mudança mínima

A dúvida do professor é "cadê a série?". O que a tira é a tela dizer, no próprio filtro, que as provas não informam série e qual é o caminho: nível + assunto. Duas peças no mesmo controle:

**3a. Legenda que responde a dúvida.** O rótulo "Nível de ensino" ganha o complemento que os outros filtros já têm ("Prova · ENEM, vestibular ou concurso").

**3b. O nível vira três botões.** Hoje é uma caixa de seleção com três opções, que custa 2 toques (abrir e escolher). Três botões lado a lado custam 1. Tocar de novo no botão marcado volta a "todos os níveis".

### Onde fica e textos exatos

```
┌─────────────────────────────────────┐
│ Filtros                           X │
│                                     │
│ Nível de ensino · as provas não     │
│ dizem a série                       │
│ ┌───────────┬───────────┬─────────┐ │
│ │Fundamental│ ▓ Médio ▓ │Superior │ │
│ └───────────┴───────────┴─────────┘ │
│ Para uma série, escolha o nível e   │
│ busque pelo assunto da série.       │
│                                     │
│ Área ou disciplina                  │
│ [ Todas as áreas                  v]│
│ Ano da prova                        │
│ [ Todos os anos                   v]│
│ [ ] Só questões com figura          │
│ ...                                 │
│ [ Limpar ]  [   Ver 112 questões  ] │
└─────────────────────────────────────┘
```

| Onde                          | Texto                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| Rótulo                        | **Nível de ensino** · as provas não dizem a série                                   |
| Botões                        | **Fundamental**, **Médio**, **Superior**                                            |
| Nome lido pelo leitor de tela | "Ensino fundamental", "Ensino médio", "Ensino superior e profissional" (os de hoje) |
| Frase abaixo dos botões       | Para uma série, escolha o nível e busque pelo assunto da série.                     |

### O que acontece ao tocar

1. Tocar em "Médio" marca o botão, atualiza a contagem de "Ver N questões" e soma 1 ao número ao lado de "Filtros", como a caixa faz hoje.
2. Tocar em outro botão troca o nível. Tocar no que está marcado desmarca (todos os níveis).
3. Nível sem questão para os outros filtros escolhidos fica desligado, em vez de sumir como some hoje da caixa: os três botões ficam sempre no mesmo lugar.
4. "Limpar" desmarca junto com os outros filtros.

### O que reaproveita

- `CAPTIONS.level` (`src/main.jsx:290`) ganha o segundo texto; o componente `Caption` já sabe mostrar "rótulo · complemento".
- `setLevel`, `setPage(1)` e `stats.levels` (`src/main.jsx:1492-1516`): só troca o `<select>` por três `<button>`.
- Estilo dos chips (`.suggestions button`), com o estado marcado que o chip de hashtag já tem. A frase de ajuda usa `.tag-note`.
- Nada muda no servidor.

### Toques

Pelo roteiro da T1: busca (1) + Filtros (1) + **"Médio" (1)** + "Ver N questões" (1) + 10 questões (10) + "Ver lista" (1) + título (1) + cabeçalho (5) + "Visualizar e imprimir" (1) + "Imprimir / salvar PDF" (1) = **23**, contra 24.

A legenda e a frase não tiram toque: tiram a dúvida que o QA registra desde o ciclo 1.

Se a 3b parecer mudança demais para um ciclo, a 3a sozinha resolve a dúvida (T1 fica em 24).

### O que NÃO fazer

- **Filtro "1º ano / 2º ano / 3º ano".** O dado não existe.
- **Adivinhar a série pelo assunto** (probabilidade = 2º ano): o currículo muda de rede para rede, e um palpite errado esconde questão boa.
- **Filtro de série só para a UPE** (SSA 1 e SSA 2): 145 questões; para quem escolhe "2º ano" e recebe 51 questões de uma prova só, parece defeito.
- **Campo "Série" no cabeçalho da prova.** "Turma" já recebe "2º B".
- **Texto longo explicando BNCC ou currículo.** Uma frase.
- **Janela de ajuda, ícone "?" ou tutorial.**
- **Trocar as outras caixas de seleção por botões** (ano tem dezenas de opções, prova tem dezenas). Só o nível tem três.
- **Esconder "Superior"** para o professor de escola: há quem prepare para concurso e o acervo é majoritariamente dele.

---

## Placar esperado

| Tarefa                                | Hoje | Proposta | De onde vem                                            |
| ------------------------------------- | ---- | -------- | ------------------------------------------------------ |
| T1 Prova de 10 questões com cabeçalho | 24   | 23       | Proposta 3b. A 1a só aparece a partir da segunda lista |
| T2 Simulado do ENEM de uma área       | 11   | 11       | Sem mudança                                            |
| T3 Lista com gabarito no final        | 12   | 12       | Sem mudança                                            |
| T4 Reabrir lista e trocar 2 questões  | 19   | 19       | Sem mudança                                            |
| T5 Mandar a lista para um colega      | 8    | 8        | Sem mudança                                            |
| T6 Achar por figura e por ano         | 9    | 9        | Sem mudança                                            |

Este ciclo rende pouco no placar e eu prefiro dizer isso a inflar: das três fricções, duas são de dúvida (2 e 3) e a parte de toque da primeira está em escolhas que são do professor. O ganho medido é 1 toque na T1; o ganho real maior, 2 toques de cabeçalho em toda lista depois da primeira, fica fora da aba limpa do roteiro.

## Ordem sugerida

1. **Proposta 3a** (legenda do nível): uma linha de texto.
2. **Proposta 2** (botões das outras áreas): conserta o que o ciclo 2 criou; um campo a mais na resposta da busca.
3. **Proposta 1a** (professor e escola lembrados): só no app.
4. **Proposta 3b** (nível em botões): só no app. O teste de navegador guardado no repositório escolhe o nível numa caixa de seleção e vai precisar de ajuste quando os testes voltarem a rodar (hoje estão suspensos pelo `AGENTS.md`).

## Não verificado

- A T1 pelo caminho "Adicionar as 12 desta página" + remover 2 (17 toques pela minha conta; ninguém mediu).
- Largura real dos três botões de nível e dos botões de área em 390px; "Ciências humanas" e "Matemática" podem não caber na mesma linha.
- Quantas áreas `others` devolve quando o primeiro grupo de prova não é o ENEM (vestibulares têm disciplinas próprias); o limite de três é para esse caso.
- Aparelho compartilhado por dois professores: o segundo vê o nome do primeiro no cabeçalho de uma lista nova. O selo "falta a turma" chama para a janela, mas não testei se basta.
- Contagens de `#energia` (579, 246, 46) lidas da busca pública do site em 2026-12-07; o resto dos números de série vem do `data/bank.json` local.
