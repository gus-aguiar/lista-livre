# Proposta do designer — Ciclo 5

- Data: 2026-12-07. Foco só na T1, por decisão do hub. Responde a [ciclo-4.md](ciclo-4.md), pela regra de corte do [estatuto](../ESTATUTO.md).
- Base: `main` em `d983dd2`, lendo `src/main.jsx`, `src/style.css`, `server/store.mjs` (`suggest`), `scripts/tags.mjs` e `data/bank.json` (21.661 questões). Nada em `src/` nem em `server/` foi alterado.
- Os esboços têm 39 colunas: cada coluna vale 10px de uma tela de 390px. São de posição, não de medida.
- Nada aqui foi implementado nem jogado (o `AGENTS.md` suspende testes). As medições foram feitas num script sobre o `data/bank.json` local.

## Resumo

| #   | Fricção                                              | Mudança mínima                                                                                                                            | Toques (roteiro novo da T1)                              |
| --- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 1   | Conferir a prova montada exige ir e voltar           | Na prova montada, as questões já aparecem inteiras na folha (enunciado, figura, alternativas), com "Trocar por outra" embaixo de cada uma | Conferir 10: 0 toques (hoje, 20 ou ida e volta à prévia) |
| 2   | 3 de 10 fora do tom em `porcentagem`                 | Primeiro as questões que trazem a palavra do assunto no enunciado; cada questão diz por que entrou                                        | Nenhum toque a menos; menos trocas                       |
| 3   | Cabeçalho custa 5 de 10; segunda prova custa 3 antes | Professor(a), Escola e Turma dentro da janela "Montar prova para mim"; botão "Montar outra prova" na prévia, que guarda a atual           | 1ª prova: 10 → **8**. 2ª prova: 11 → **6**               |

**Meta do hub (pelo menos 2 toques na T1):** a primeira prova rende 2, a segunda rende 5. A T1 inteira (duas provas impressas) passa de 21 para 14 toques.

Sobre a pergunta "Apagar esta lista? Ela não volta." em 16px: de acordo, não muda nada desta proposta.

---

## 1. Conferir a prova montada sem ir e voltar

### O que existe hoje

- A folha mostra uma linha por questão (cerca de 35 caracteres).
- Tocar no nome da questão ("ENEM 2023 · Questão 138") já abre a questão inteira numa janela (`src/main.jsx`, botão `selected-title`). Conferir 10 por aí custa 20 toques (abrir e fechar cada uma), e "Trocar por outra" não está na janela.
- A prévia mostra tudo, mas lá não se troca.

### Mudança mínima

**Na prova montada pelo site, a folha já abre com as questões inteiras.** Enunciado, figura e alternativas, como na prévia, com "Trocar por outra" logo abaixo de cada questão: o botão fica onde o olho está quando a pessoa acaba de ler.

Vale só para lista que veio do "Montar prova para mim", porque é o caso em que o professor recebeu questões que não leu. Lista montada à mão, pelos cartões, continua abrindo compacta: ali ele já leu cada cartão antes de adicionar.

Um botão acima das questões alterna entre os dois jeitos.

### Aberto (o padrão da prova montada)

```
┌─────────────────────────────────────┐
│ Sua próxima lista          [10]   X │
│ TÍTULO DA LISTA                     │
│ [ Prova de Porcentagem            ] │
│ ≡ Cabeçalho e instruções ✓        > │
│ As 8 primeiras falam em             │
│ "porcentagem". 2 entraram por       │
│ palavra parecida e estão marcadas.  │
│ Confira e troque as que não servirem│
│ [ Mostrar só a lista ]              │
│ ┌─────────────────────────────────┐ │
│ │ 01 Matemática                 X │ │
│ │ ENEM 2023 · Questão 167         │ │
│ │ Fala em "porcentagem".          │ │
│ │                                 │ │
│ │ Um supermercado vende um produto│ │
│ │ com desconto de 20% para quem   │ │
│ │ compra mais de três unidades…   │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │          (figura)           │ │ │
│ │ └─────────────────────────────┘ │ │
│ │ A) 12%   B) 15%   C) 18%        │ │
│ │ D) 20%   E) 25%                 │ │
│ │                                 │ │
│ │ [ ⇄ Trocar por outra ]          │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ 02 Matemática                 X │ │
│ │ ...                             │ │
├─────────────────────────────────────┤
│ [ 🖨 Visualizar e imprimir        →] │
│ [ 💾 Salvar lista ][ ➤ Enviar para ] │
│                    [   um colega   ] │
└─────────────────────────────────────┘
```

(O texto da questão no esboço é ilustrativo.)

### Fechado (como é hoje, ao tocar em "Mostrar só a lista")

```
┌─────────────────────────────────────┐
│ ≡ Cabeçalho e instruções ✓        > │
│ As 8 primeiras falam em             │
│ "porcentagem". 2 entraram por …     │
│ [ Ler as questões inteiras ]        │
│ ┌─────────────────────────────────┐ │
│ │ 01 Matemática                 X │ │
│ │ ENEM 2023 · Questão 167         │ │
│ │ Um supermercado vende um pro…   │ │
│ │ Fala em "porcentagem".          │ │
│ │ [ ⇄ Trocar por outra ]   [↑][↓] │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ 02 Matemática                 X │ │
│ │ ENEM 2022 · Questão 163         │ │
│ │ Em uma universidade, atuam…     │ │
│ │ Fala em "porcentagem".          │ │
│ │ [ ⇄ Trocar por outra ]   [↑][↓] │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [ 🖨 Visualizar e imprimir        →] │
└─────────────────────────────────────┘
```

### Textos exatos

| Onde                            | Texto                        |
| ------------------------------- | ---------------------------- |
| Botão, com as questões abertas  | **Mostrar só a lista**       |
| Botão, com as questões fechadas | **Ler as questões inteiras** |
| Botão de troca (sem mudança)    | **Trocar por outra**         |

### O que acontece ao tocar

- **"Trocar por outra", aberto:** a substituta aparece inteira no mesmo lugar, já pronta para ler. Aviso "Questão trocada." com "Desfazer", como hoje.
- **"Mostrar só a lista":** todas fecham de uma vez; a folha volta ao tamanho de hoje.
- **"Ler as questões inteiras":** todas abrem de uma vez.
- A escolha vale para a lista que está aberta; uma prova nova montada pelo site abre de novo com as questões inteiras.

### Como convive com reordenar e remover

- **Remover (X):** fica no topo de cada questão nos dois jeitos.
- **Reordenar (↑ ↓):** só no jeito fechado. Com as questões inteiras, cada uma ocupa uma tela ou mais; ao subir uma posição ela some da vista e a pessoa se perde. Quem quer mudar a ordem toca em "Mostrar só a lista" (1 toque) e usa as setas como hoje.
- **Rodapé fixo:** "Visualizar e imprimir", "Salvar lista" e "Enviar para um colega" continuam sempre à vista. A folha fica comprida, mas nenhum toque da T1 depende de rolar até o fim.
- **Título e "Cabeçalho e instruções"** continuam no topo da folha, antes das questões.

### Quantos toques custa conferir 10 questões

| Caminho                                                | Toques                                                   |
| ------------------------------------------------------ | -------------------------------------------------------- |
| Hoje, pela janela de cada questão                      | 20 (abrir e fechar 10 vezes)                             |
| Hoje, pela prévia                                      | 2 por ida e volta, e a troca é feita de memória na folha |
| **Proposta: a folha já abre com as questões inteiras** | **0**; só rolar                                          |
| Cada troca                                             | 1, sem sair do lugar                                     |

### O que reaproveita

- `QuestionBody` (`src/main.jsx:654`), o mesmo componente da janela de questão e da prévia, que já desenha figura e alternativas.
- `.selected-question`, `swap`, `remove`, `move`. Um estado a mais ("aberto ou fechado") e uma classe de CSS que esconde as setas no jeito aberto.

### O que NÃO fazer

- **Abrir uma a uma** (toque em cada questão para expandir): seriam 10 toques para conferir 10. O pedido do hub falava em "expansível"; proponho expandir todas de uma vez porque custa 0 ou 1 toque em vez de 10.
- **Abrir inteiras as listas montadas à mão.** Ali a leitura já aconteceu no cartão; a folha comprida só atrapalharia a T2 (12 questões) e a T4.
- **"Trocar por outra" dentro da prévia de impressão.** A prévia é o papel; mexer nela mistura conferir com imprimir.
- **Mostrar o gabarito na folha.** A prévia já tem "Incluir gabarito no final".
- **Arrastar para reordenar com as questões abertas.**
- **Miniatura da figura no jeito fechado.** O jeito aberto já mostra a figura inteira.

---

## 2. Qualidade da sugestão: por que cada questão entrou

### O que o acervo tem de verdade

- **Não existe campo de tópico.** Os campos de uma questão são: `id`, `title`, `year`, `index`, `discipline`, `context`, `alternativesIntroduction`, `alternatives`, `files`, `tags`, `sourceUrl`, `language`, `qualityWarnings`, `source`, `exam`, `rights`, `level`, `figures`, `number`, `answer`, `status`, `statusReason`, `provenance`, `imageOnly`, `format`. O único que fala de assunto é `tags`.
- **A hashtag não é classificação de assunto.** Ela é posta por uma regra de palavras-chave (`scripts/tags.mjs`): a questão ganha `#porcentagem` se o texto tiver "porcentagem", "percentual", "juros" **ou** "desconto"; ganha `#probabilidade` com "probabilidade", "aleatori…" ou "sorteio"; `#geometria` com "triângulo", "cilindro", "diâmetro" etc.
- **A busca da sugestão acha a hashtag como se fosse texto** (o índice de busca inclui as tags). Por isso uma questão de juros compostos, que não traz a palavra "porcentagem", entra numa prova de porcentagem.

### As três fora do tom que o QA achou

Conferi as três no acervo. **Nenhuma traz a palavra "porcentagem" no enunciado.** Entraram só pela hashtag:

| Questão        | O que o enunciado traz | Por que ganhou `#porcentagem` |
| -------------- | ---------------------- | ----------------------------- |
| ENEM 2018 Q137 | juros compostos        | "juros", "desconto"           |
| ENEM 2017 Q136 | juros compostos        | "juros"                       |
| ENEM 2021 Q141 | expressão algébrica    | "percentual"                  |

### Medição: palavra no enunciado x só hashtag

Candidatas de Ensino médio, na área dominante, já sem as questões com aviso de qualidade:

| Assunto         | Candidatas | Com a palavra no enunciado | Só a hashtag (palavra parecida) | Nas 10 de hoje, só hashtag |
| --------------- | ---------- | -------------------------- | ------------------------------- | -------------------------- |
| `probabilidade` | 50         | 46                         | 4                               | 0                          |
| `porcentagem`   | 54         | 11                         | 43                              | **9**                      |
| `energia`       | 138        | 103                        | 35                              | 2                          |
| `genetica`      | 58         | 31                         | 27                              | 4                          |
| `estatistica`   | 30         | 7                          | 23                              | 8                          |
| `geometria`     | 81         | 3                          | 78                              | 10                         |

Três leituras:

1. Em `porcentagem`, 9 das 10 sugeridas hoje não trazem a palavra. O QA aceitou 7 delas (as de "percentual" e "desconto" costumam servir); as 3 que recusou estão todas nesse grupo.
2. Em `probabilidade` quase tudo traz a palavra: por isso o QA achou as 10 no ponto.
3. Em `geometria` é o contrário: quase nenhuma questão escreve "geometria"; as boas são as de "triângulo" e "cilindro". A hashtag ali é o que funciona.

### Regra de ordenação proposta

O hub sugeriu: primeiro hashtag **e** palavra, depois só hashtag, depois só palavra. O dado pede um ajuste: **quem traz a palavra do assunto sempre ganha a hashtag** (a palavra está na regra da hashtag). Então "hashtag e palavra" é o mesmo que "palavra", e a hashtag sozinha é o sinal mais fraco, não o mais forte. "Só palavra, sem hashtag" só acontece em assunto que não tem regra de hashtag (por exemplo `função`, cuja hashtag é `#funcoes`); nesse caso a palavra é tudo o que há, e vale como primeira classe.

A regra, na ordem:

1. **Grupo de prova, como hoje** (ENEM na frente). Isso não muda: evita que três questões de concurso que escrevem "geometria" passem na frente do ENEM.
2. **Dentro do grupo, primeiro as que trazem a palavra do assunto no enunciado** (texto-base, comando ou alternativas). Depois as que entraram só pela hashtag.
3. **Dentro de cada uma dessas duas turmas, uma por prova e ano**, da mais nova para a mais antiga, como hoje.

Assunto com mais de uma palavra ("revolução francesa"): vale "traz a palavra" quando traz todas.

O que a regra daria, simulado no acervo local:

| Assunto         | Hoje: com a palavra, nas 10 | Proposta: com a palavra, nas 10 | Observação                                                                             |
| --------------- | --------------------------- | ------------------------------- | -------------------------------------------------------------------------------------- |
| `probabilidade` | 10                          | 10                              | As mesmas 10                                                                           |
| `porcentagem`   | 1                           | 8                               | As 2 restantes entram por "percentual" e "desconto". **As 3 fora do tom saem das 10**  |
| `energia`       | 8                           | 10                              |                                                                                        |
| `genetica`      | 6                           | 10                              |                                                                                        |
| `estatistica`   | 2                           | 5                               | As outras 5 entram por "mediana", "média aritmética", "desvio padrão"                  |
| `geometria`     | 0                           | 0                               | As mesmas 10 de hoje; cada uma passa a dizer por que entrou ("triângulo", "diâmetro"…) |

Custo: em `porcentagem` a prova deixa de ser "uma de cada ano" (2018 aparece duas vezes e faltam anos sem questão que traga a palavra). A frase da folha precisa parar de prometer isso.

### Mostrar por que cada questão entrou

Uma linha curta em cada questão, logo abaixo do nome da prova. Ela mostra **a palavra que o site achou**, que é o que o dado sustenta. Não diz "é de porcentagem".

| Caso                                      | Texto na questão                                                                       |
| ----------------------------------------- | -------------------------------------------------------------------------------------- |
| Traz a palavra do assunto                 | **Fala em "porcentagem".**                                                             |
| Entrou só pela hashtag                    | **Não fala em "porcentagem". Entrou por "juros".** (com o destaque do selo "Conferir") |
| Substituta que veio de "Trocar por outra" | O mesmo, conforme o caso                                                               |

A frase no topo da lista passa a contar as duas turmas:

| Caso                              | Frase no topo da lista                                                                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Todas trazem a palavra            | **As 10 falam em "probabilidade". Confira e troque as que não servirem.**                                                                                  |
| Parte entrou por palavra parecida | **As 8 primeiras falam em "porcentagem". 2 entraram por palavra parecida e estão marcadas. Confira e troque as que não servirem.**                         |
| Nenhuma traz a palavra            | **Nenhuma questão fala em "geometria" com essa palavra. O site trouxe as de palavras parecidas; cada uma diz qual. Confira e troque as que não servirem.** |
| Acabou a reserva (como hoje)      | Não há mais questões deste assunto para trocar.                                                                                                            |

A frase de hoje ("uma questão de cada ano, das provas mais novas para as mais antigas") sai: com a nova ordem ela deixa de ser verdade em vários assuntos.

```
┌─────────────────────────────────────┐
│ │ 09 Matemática                 X │ │
│ │ ENEM 2023 · Questão 157         │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ Não fala em "porcentagem".  │ │ │
│ │ │ Entrou por "percentual".    │ │ │
│ │ └─────────────────────────────┘ │ │
│ │ Um professor, para promover a   │ │
│ │ aprendizagem dos estudantes em  │ │
│ │ estatística, propôs…            │ │
│ │ [ ⇄ Trocar por outra ]          │ │
└─────────────────────────────────────┘
```

### O que o servidor precisa (`suggest`, `server/store.mjs`)

- Separar "traz a palavra no enunciado" de "só hashtag". O jeito mais simples: testar, em cada candidata já carregada, se os termos aparecem em `context`, `alternativesIntroduction` e no texto das alternativas (a função já percorre as candidatas uma a uma para o corte de texto-base).
- Montar as rodadas por prova e ano duas vezes dentro de cada grupo de prova: primeiro a turma com a palavra, depois a outra.
- Para a turma "só hashtag", achar **qual palavra** da regra apareceu. As regras estão em `scripts/tags.mjs` (`rules`, já exportado); o servidor passa a importá-las e devolve a primeira palavra do enunciado que casa com a regra da hashtag do assunto.
- Resposta: cada item ganha `why` (`{ word: "porcentagem", direct: true }` ou `{ word: "juros", direct: false }`), e a reserva `spare` passa a levar o `why` de cada código, para a substituta também dizer por que entrou.
- Nada muda no banco nem na carga.

### Toques

Nenhum a menos no roteiro. O ganho é em trocas: em `porcentagem`, o QA trocaria 3 de 10 (3 toques); pela simulação, as 3 saem das 10.

### O que NÃO fazer

- **Escrever "questão de porcentagem", "assunto: porcentagem" ou "#porcentagem" como se fosse classificação.** O dado só sustenta "o texto traz esta palavra".
- **Tirar as que entraram só pela hashtag.** Em `geometria` e `estatistica` elas são a maioria das boas. Vão para o fim e ficam marcadas.
- **Dar peso à palavra no comando da questão** ("palavra na pergunta"). Medi: em `genetica` só 3 das 58 candidatas trazem a palavra no comando; não separa nada.
- **Lista de sinônimos mantida à mão** ("porcentagem = percentual"). É o que a regra de hashtag já faz, e foi ela que trouxe "juros".
- **Mexer nas regras de hashtag** (tirar "juros" de `#porcentagem`). É dos extratores e muda a busca inteira.
- **Nota de "relevância" ou estrelas** na questão.
- **Explicar na tela o que é hashtag.**

---

## 3. Cabeçalho e segunda prova

### Onde estão os toques hoje

| Passo                                            | 1ª prova | 2ª prova |
| ------------------------------------------------ | -------- | -------- |
| Chegar a uma lista vazia                         | 0        | 3        |
| "Montar prova para mim", assunto, "Montar prova" | 3        | 3        |
| Cabeçalho: abrir, campos, "Concluir"             | 5        | 3        |
| "Visualizar e imprimir", "Imprimir / salvar PDF" | 2        | 2        |
| **Total**                                        | **10**   | **11**   |

Dos 5 toques de cabeçalho da primeira prova, 3 são os campos e 2 são abrir e fechar a janela. Dos 3 da segunda, 1 é a turma e 2 são abrir e fechar.

### 3a. Mudança mínima: o cabeçalho entra na janela "Montar prova para mim"

A janela que já pergunta **o que** vai na prova passa a perguntar também **para quem**. Somem os 2 toques de abrir e fechar "Cabeçalho e instruções".

Primeira prova neste aparelho (nada lembrado):

```
┌─────────────────────────────────────┐
│ Montar prova para mim             X │
│ Assunto                             │
│ [ probabilidade                   ] │
│ Nível de ensino                     │
│ [Fundamental] [▓ Médio ▓] [Superior]│
│ Quantas questões                    │
│ [  5  ] [▓ 10 ▓] [ 15 ] [ 20 ]      │
│                                     │
│ Para o cabeçalho da prova           │
│ Professor(a)                        │
│ [ Prof. Teste                     ] │
│ Escola                              │
│ [ Escola Estadual Modelo          ] │
│ Turma                               │
│ [ 2º B                            ] │
│                                     │
│ [          Montar prova           ] │
└─────────────────────────────────────┘
```

Segunda prova em diante (professor e escola lembrados, turmas já usadas como botões):

```
┌─────────────────────────────────────┐
│ Montar prova para mim             X │
│ Assunto                             │
│ [ porcentagem                     ] │
│ Nível de ensino                     │
│ [Fundamental] [▓ Médio ▓] [Superior]│
│ Quantas questões                    │
│ [  5  ] [▓ 10 ▓] [ 15 ] [ 20 ]      │
│                                     │
│ Para o cabeçalho da prova           │
│ Prof. Teste · Escola Estadual       │
│ Modelo                    [ Mudar ] │
│ Turma                               │
│ [ 2º B ]  [ 1º C ]                  │
│ [ outra turma                     ] │
│                                     │
│ [          Montar prova           ] │
└─────────────────────────────────────┘
```

### De onde vem a turma

- **Das turmas que o professor já digitou neste aparelho.** As quatro últimas viram botões, a mais recente primeiro. Um toque no botão preenche a turma.
- **Nenhuma vem marcada.** No ciclo 3 deixei a turma fora do que é lembrado, porque turma errada impressa é pior que campo vazio. Isso continua: o site oferece, o professor escolhe com um toque. Se não tocar em nada, a prova sai sem turma e o selo "falta a turma" aparece na folha, como hoje.
- **Turma nova:** digita no campo "outra turma" (1 toque, pela regra do roteiro). Ela entra nos botões da próxima vez.
- Ficam guardadas só neste navegador, junto de professor e escola (`lista-livre-header`).

### Textos exatos

| Onde                            | Texto                                                  |
| ------------------------------- | ------------------------------------------------------ |
| Título do bloco                 | **Para o cabeçalho da prova**                          |
| Campos, primeira vez            | **Professor(a)** · **Escola** · **Turma**              |
| Linha com o que está lembrado   | Prof. Teste · Escola Estadual Modelo — botão **Mudar** |
| Campo de turma quando há botões | dica dentro do campo: **outra turma**                  |

- **"Mudar"** troca a linha pelos dois campos, já preenchidos, para corrigir.
- Os três campos são opcionais: "Montar prova" depende só do assunto.
- A frase "O site escolhe questões de anos diferentes, com gabarito. Você confere e troca as que não quiser." sai da janela, para caber o bloco novo. A folha da lista já diz o critério e manda conferir (proposta 2).
- "Cabeçalho e instruções" continua na folha da lista, para corrigir depois e para as instruções.

### 3b. Mudança mínima: "Montar outra prova" na prévia

A tarefa termina na prévia de impressão. É ali que o professor decide fazer a próxima. Um botão **"Montar outra prova"** na barra do topo da prévia abre direto a janela "Montar prova para mim".

```
┌─────────────────────────────────────┐
│ ‹ Voltar ao editor  [ ] Incluir     │
│                     gabarito no fim │
│ [ + Montar outra prova ]            │
├─────────────────────────────────────┤
│ Escola Estadual Modelo              │
│ Prova de Probabilidade              │
│ Professor(a): Prof. Teste  Turma: 2º│
│ Nome: ____________  Data: __/__/__  │
│ ─────────────────────────────────── │
│ 1. ENEM 2023 · Matemática · Q138    │
│ Visando atrair mais clientes, o     │
│ gerente de uma loja anunciou…       │
├─────────────────────────────────────┤
│ [ Baixar .docx ] [ 🖨 Imprimir /    ]│
│                  [   salvar PDF     ]│
└─────────────────────────────────────┘
```

### O que faz com a lista atual, sem perder nada

1. "Montar outra prova" abre a janela por cima da prévia. Nada muda na lista ainda; fechar a janela volta à prévia.
2. Ao tocar em "Montar prova", o site **guarda a prova atual em "Listas"** (o mesmo "Salvar lista" de hoje) e só então põe a prova nova na folha.
3. O aviso diz onde a anterior ficou: **"Prova montada: 10 questões de Matemática. A anterior está guardada em Listas."** com "Desfazer".
4. **Se não der para guardar** (site em atualização, limite de listas da demonstração): nada é trocado, e aparece a pergunta que já existe, "Montar uma prova nova? … Ela será trocada pela prova nova."
5. A mesma regra passa a valer para o botão "Montar prova para mim" da tela do banco quando há lista em andamento: guarda e monta, sem perguntar. A pergunta fica só para o caso 4.

Com isso "Desfazer" traz a lista de volta nos 6 segundos do aviso, e depois disso ela está em "Listas", com data. Nenhum caminho perde a prova anterior.

### Toques, passo a passo

Primeira prova:

| #   | Passo                                            | Toques |
| --- | ------------------------------------------------ | ------ |
| 1   | "Montar prova para mim"                          | 1      |
| 2   | Assunto: `probabilidade`                         | 1      |
| 3–5 | Professor(a), Escola, Turma, na mesma janela     | 3      |
| 6   | "Montar prova" (a folha abre com as 10 inteiras) | 1      |
| 7   | "Visualizar e imprimir"                          | 1      |
| 8   | "Imprimir / salvar PDF"                          | 1      |
|     | **Total**                                        | **8**  |

Segunda prova, na mesma aba:

| #   | Passo                                                       | Toques |
| --- | ----------------------------------------------------------- | ------ |
| 1   | "Montar outra prova" (na prévia)                            | 1      |
| 2   | Assunto: `porcentagem`                                      | 1      |
| 3   | Turma: `3º A` (digitada; seria 1 toque também pelo botão)   | 1      |
| 4   | "Montar prova" (guarda a anterior; a folha abre com a nova) | 1      |
| 5   | "Visualizar e imprimir"                                     | 1      |
| 6   | "Imprimir / salvar PDF"                                     | 1      |
|     | **Total**                                                   | **6**  |

- **Primeira prova: 10 → 8.** Segunda: **11 → 6.** As duas juntas: 21 → 14.
- O pedido falava em cabeçalho "de 5 para 2". Na primeira prova ele fica em **3**: são três campos que o site não tem como saber, e cada campo conta 1. Na segunda fica em **1**.
- "Segunda prova em 1 toque": chegar à janela custa 1 toque (hoje, 3 até a lista vazia e mais 1 para abrir a janela).
- O QA precisa reescrever os passos 4 e 6 a 8 do roteiro da T1.

### O que reaproveita

- A janela "Montar prova para mim" e seus campos; `form-label`; os botões de nível como modelo para os de turma.
- `lista-livre-header` no `localStorage` (ganha a lista de turmas) e `empty()`, que já lê professor e escola.
- `save()` para guardar a prova anterior, o mesmo de "Salvar e criar outra lista".
- `.preview-toolbar` (`src/main.jsx:2740`), que já quebra em duas linhas no celular.

### O que NÃO fazer

- **Turma já marcada** com a última usada.
- **Imprimir direto**, pulando a folha: a prova montada precisa ser lida antes (proposta 1).
- **Tirar "Cabeçalho e instruções" da folha.**
- **Tela de "Minhas turmas"**, cadastro de turmas, apagar turma. As quatro últimas e pronto.
- **Perguntar "Guardar a prova atual?"** antes de montar outra. Guardar sempre é mais seguro e custa zero toque; quem não quer apaga em "Listas".
- **"Montar outra prova" também na folha da lista ou no rodapé.** Na tela do banco já existe "Montar prova para mim"; na prévia entra este. Dois lugares, um para cada ponto em que a pessoa está.
- **Lembrar o assunto da prova anterior** no campo "Assunto".
- **Campo de instruções na janela.** O texto padrão serve para a T1.

---

## Placar esperado

| Medição                        | Hoje | Proposta | De onde vem                                           |
| ------------------------------ | ---- | -------- | ----------------------------------------------------- |
| T1, primeira prova             | 10   | **8**    | Proposta 3a (cabeçalho na janela)                     |
| T1, segunda prova na mesma aba | 11   | **6**    | Propostas 3a e 3b                                     |
| T2 a T6                        | —    | —        | Sem mudança; a folha só abre inteira em prova montada |

Fora do placar de toques, e é o que mais muda para o professor: conferir as 10 questões sem sair da folha (proposta 1) e receber menos questões fora do tom, cada uma dizendo por que entrou (proposta 2).

## Ordem sugerida

1. **Proposta 3a** (cabeçalho na janela): é a que garante os 2 toques da meta na primeira prova.
2. **Proposta 3b** ("Montar outra prova", guardando a atual).
3. **Proposta 1** (questões inteiras na folha): só no app.
4. **Proposta 2** (ordem e "por que entrou"): mexe em `suggest`; a 1 e a 2 se completam, porque a linha do porquê aparece na questão aberta.

## Não verificado

- Nada foi implementado nem jogado. Os números da proposta 2 vêm de um script sobre o `data/bank.json` local, com busca de palavra aproximada à do servidor (prefixo da palavra, sem acento); a contagem exata no servidor pode variar em uma ou duas questões.
- Se as 8 questões de `porcentagem` que trazem a palavra são mesmo boas para uma prova do assunto: medi a palavra, não li as questões.
- Altura da janela "Montar prova para mim" com o bloco do cabeçalho em 844px, principalmente com o teclado aberto: a janela vai precisar rolar.
- Peso de desenhar 10 questões inteiras, com figura, dentro da folha num celular médio.
- Comprimento da folha aberta com 20 questões.
- O limite de listas salvas da demonstração e a mensagem que o servidor dá quando ele estoura (o caso 4 da proposta 3b depende disso).
- Se a barra do topo da prévia comporta o terceiro item sem empurrar demais o papel para baixo.
- Como aparece a palavra do porquê quando a regra casa só um pedaço de palavra (a regra de `#geometria` casa "geometri"; o servidor precisa devolver a palavra inteira do texto, com acento).
