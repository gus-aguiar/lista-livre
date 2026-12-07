# Proposta do designer — Ciclo 4

- Data: 2026-12-07. Responde às três piores fricções que sobraram em [ciclo-3.md](ciclo-3.md) e à observação à margem ("Começar uma lista vazia"), pela regra de corte do [estatuto](../ESTATUTO.md).
- Base: `main` em `b6c0f66`, lendo `src/main.jsx`, `src/style.css`, `server/store.mjs` e `server/app.mjs`. Nada em `src/` nem em `server/` foi alterado.
- Os esboços têm 39 colunas: cada coluna vale 10px de uma tela de 390px. São de posição, não de medida.
- Nada aqui foi implementado nem testado (o `AGENTS.md` suspende rodadas de teste). O que depende de medida real está em "Não verificado".

## Resumo

Mudança de rumo pedida pelo hub no meio do ciclo: em vez de aparar toque a toque, um salto na T1.

| #   | Fricção                                            | Mudança mínima                                                                                                                  | Toques (roteiro)                                       |
| --- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | T1: 23 toques, 10 deles de "Adicionar" um a um     | **Montar prova para mim**: assunto, nível e quantidade numa janela; o site sugere as questões e cada uma tem "Trocar por outra" | T1: 23 → **10** (8 a partir da segunda lista)          |
| 2   | T4: não dá para apagar lista salva                 | "Apagar" em cada lista de "Minhas listas", com confirmação na própria linha                                                     | T4: 19 → 19. Limpeza: 3 toques na tela, sem API        |
| 3   | T6: figura não chega na disciplina                 | A linha "Ver só as de:" aparece também quando só há filtros                                                                     | T6: 9 → 9 como é medida; pelo passo 4 à risca, 12 → 10 |
| 4   | Fora das âncoras: lista vazia deixa a folha aberta | "Começar uma lista vazia" fecha a folha e avisa                                                                                 | Segunda lista: 1 toque a menos                         |

Pela regra de corte, só a proposta 1 mexe no placar. A 2 destrava uma ação que falta. A 3 e a 4 não mexem no placar como ele é medido hoje; digo em cada uma por que as mantive e deixo o corte na mão do hub.

**Cortado da primeira versão deste documento:** a frase "Não quer alguma? Toque em 'Adicionada' no cartão para tirar." e a troca do roteiro da T1 para "põe a página e tira 2". Com o "Montar prova para mim", as duas deixam de mexer no placar.

---

## 1. Montar prova para mim (T1)

### O que o acervo tem, e o que não tem

Conferi `data/bank.json` (21.661 questões) e `server/store.mjs` antes de desenhar.

| O professor esperaria        | Existe no dado?                                                                                                                                                 |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dificuldade (fácil, difícil) | **Não.** Nenhum campo.                                                                                                                                          |
| Série (1º, 2º, 3º ano)       | **Não.** Só nível: médio 7.335, superior 14.154, fundamental 172.                                                                                               |
| Assunto                      | Só como palavra no texto e hashtag automática por palavra-chave. Não é classificação pedagógica.                                                                |
| Ano e prova                  | **Sim**, em todas (`year`, `source`, `exam`).                                                                                                                   |
| Gabarito                     | **Sim**, em todas as 21.661 (`answer` ou a alternativa marcada como correta).                                                                                   |
| Questão anulada              | **Sim**: 548, marcadas em `qualityWarnings`.                                                                                                                    |
| Aviso de qualidade           | **Sim**: 5.462 questões têm algum aviso (anulada, enunciado só em imagem, transcrição de terceiros não conferida com o caderno oficial, alternativas faltando). |
| Texto-base repetido          | **Sim**, dá para detectar: 2.042 grupos de questões da mesma prova com o mesmo texto-base.                                                                      |

### Com que critério o site escolhe (e o que ele diz na tela)

O site **não escolhe por dificuldade nem por série**, e a tela não promete isso. O critério é este, na ordem:

1. **Entram** as questões do nível escolhido que trazem a palavra do assunto (a mesma busca de hoje).
2. Se o assunto é claramente de uma área (a regra da metade do ciclo 2), **só as dessa área**. Para `probabilidade`, Matemática.
3. **Ficam de fora** as que têm qualquer aviso de qualidade: anuladas, enunciado só em imagem, e as transcrições não conferidas com o caderno oficial (hoje, Fuvest, Unicamp, OAB e POSCOMP). Numa prova que o professor leu menos, não entra questão que o próprio site manda conferir.
4. **Uma por texto-base:** duas questões da mesma prova com o mesmo texto não entram juntas.
5. **Espalhadas por ano e prova:** primeiro uma questão de cada prova e ano, da prova mais nova para a mais antiga, com o ENEM na frente (a ordem de provas que a busca já usa). Só quando acabam os anos é que entra a segunda questão de um mesmo ano.
6. Dentro de uma prova e ano, entra a primeira pela ordem da prova. É arbitrário, e é o mesmo para todo mundo: a mesma busca dá a mesma sugestão.

Simulei no acervo local com `probabilidade` + Ensino médio: 112 questões achadas, 63 de Matemática, cerca de 60 candidatas depois dos cortes. As 10 sugeridas saem do ENEM, uma por ano, de 2023 para trás.

Na tela isso vira uma frase só: **"O site escolheu uma questão de cada ano, das provas mais novas para as mais antigas."**

### Onde fica a entrada (uma só)

Um botão **"Montar prova para mim"** na tela do banco, logo abaixo do campo de busca. É o único lugar.

```
┌─────────────────────────────────────┐
│ lista livre        Banco   Listas   │
│                                     │
│ Boas questões. Infinitas conexões.  │
│ [🔍 Busque por assunto, #hashtag… ] │
│ ┌─────────────────────────────────┐ │
│ │      Montar prova para mim      │ │
│ └─────────────────────────────────┘ │
│ [≡ Filtros]         21.661 questões │
│ Explore conexões  [#meio-ambiente]  │
│ [#energia] [#tecnologia] ...        │
│ ┌─────────────────────────────────┐ │
│ │ [Linguagens]                    │ │
│ │ ENEM 2023 • Questão 1           │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

### Os três campos e seus padrões

Tocar no botão abre uma janela (a mesma `.modal` de "Cabeçalho e instruções"):

```
┌─────────────────────────────────────┐
│ Montar prova para mim             X │
│                                     │
│ Assunto                             │
│ [ probabilidade                   ] │
│                                     │
│ Nível de ensino                     │
│ ┌───────────┬───────────┬─────────┐ │
│ │Fundamental│ ▓ Médio ▓ │Superior │ │
│ └───────────┴───────────┴─────────┘ │
│ Quantas questões                    │
│ ┌────────┬────────┬────────┬──────┐ │
│ │   5    │ ▓ 10 ▓ │   15   │  20  │ │
│ └────────┴────────┴────────┴──────┘ │
│ O site escolhe questões de anos     │
│ diferentes, com gabarito. Você      │
│ confere e troca as que não quiser.  │
│                                     │
│ [          Montar prova           ] │
└─────────────────────────────────────┘
```

| Campo                | Padrão                                                       | Por quê                                                                                   |
| -------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| **Assunto**          | O que já estiver no campo de busca (sem o `#`); senão, vazio | Quem já buscou não digita de novo. Dica no campo: "Ex.: probabilidade"                    |
| **Nível de ensino**  | **Médio** marcado; lembra a última escolha neste aparelho    | Das questões de nível fundamental ou médio do acervo, 98% são de médio (7.335 contra 172) |
| **Quantas questões** | **10** marcado; lembra a última escolha                      | É o pedido da T1. Quatro botões, sem campo de número                                      |

"Montar prova" fica desligado enquanto o assunto está vazio. Os filtros da tela do banco (área, ano, prova, figura) **não** entram aqui: a janela usa só os três campos.

### O que aparece depois

A janela fecha e **a folha da lista abre já com as questões**. Três coisas mudam nela:

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │
│ │ ✓ Prova montada: 10 questões de │ │
│ │   Matemática.        [Desfazer] │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Sua próxima lista          [10]   X │
│ TÍTULO DA LISTA                     │
│ [ Prova de Probabilidade          ] │
│ ≡ Cabeçalho e instruções          > │
│ O site escolheu uma questão de cada │
│ ano, das provas mais novas para as  │
│ mais antigas. Confira e troque as   │
│ que não servirem.                   │
│ ┌─────────────────────────────────┐ │
│ │ 01 Matemática                 X │ │
│ │ ENEM 2023 · Questão 138  [↑][↓] │ │
│ │ Visando atrair mais clientes, … │ │
│ │ [ ⇄ Trocar por outra ]          │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ 02 Matemática                 X │ │
│ │ ENEM 2022 · Questão 137  [↑][↓] │ │
│ │ [ ⇄ Trocar por outra ]          │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [ 🖨 Visualizar e imprimir        →] │
│ [ 💾 Salvar lista ][ ➤ Enviar para ] │
│                    [   um colega   ] │
└─────────────────────────────────────┘
```

1. **Título já preenchido:** "Prova de " + o assunto com a primeira letra maiúscula ("Prova de Probabilidade"). Só quando o título ainda é o padrão ("Minha lista de exercícios"); título que a pessoa escreveu não é trocado. Continua editável.
2. **Uma frase acima das questões**, que diz o critério e o que fazer. Fica enquanto houver questão para trocar.
3. **"Trocar por outra"** em cada questão.

### Textos exatos

| Onde                                       | Texto                                                                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Botão de entrada                           | **Montar prova para mim**                                                                                                  |
| Título da janela                           | **Montar prova para mim**                                                                                                  |
| Rótulos                                    | **Assunto** · **Nível de ensino** · **Quantas questões**                                                                   |
| Frase da janela                            | O site escolhe questões de anos diferentes, com gabarito. Você confere e troca as que não quiser.                          |
| Botão da janela                            | **Montar prova** (enquanto busca: "Montando…")                                                                             |
| Aviso, com área dominante                  | **Prova montada: 10 questões de Matemática.** — botão **Desfazer**                                                         |
| Aviso, sem área dominante                  | **Prova montada: 10 questões.** — botão **Desfazer**                                                                       |
| Frase na folha da lista                    | O site escolheu uma questão de cada ano, das provas mais novas para as mais antigas. Confira e troque as que não servirem. |
| Botão em cada questão                      | **Trocar por outra**                                                                                                       |
| Aviso ao trocar                            | **Questão trocada.** — botão **Desfazer**                                                                                  |
| Quando não há mais o que trocar            | A frase vira: **Não há mais questões deste assunto para trocar.** Os botões "Trocar por outra" somem.                      |
| Menos questões que o pedido (ex.: achou 6) | **Só achei 6 questões sobre "probabilidade" neste nível. A prova ficou com 6.** — botão **Desfazer**                       |
| Nenhuma questão (a janela continua aberta) | **Não achei questão sobre "xyz" no Ensino médio. Tente outra palavra ou outro nível.**                                     |

### Trocar por outra, com 1 toque

- Ao montar, o servidor devolve as N questões **e uma fila de reserva**: as próximas candidatas, na mesma ordem do critério (até 30).
- Tocar em "Trocar por outra" põe **a próxima da fila no mesmo lugar** da questão trocada. A que saiu não volta para a fila.
- Por isso a substituta não é sorteio: é a seguinte pelo mesmo critério (o próximo ano ainda não usado; depois, a segunda questão de um ano).
- A fila fica no rascunho deste aparelho, junto da lista. Não vai para o servidor.
- Questão que o professor adicionou à mão pelo banco não ganha "Trocar por outra" (não veio da sugestão); se ela estiver na fila, a fila a pula.
- Lista reaberta de "Minhas listas" ou recebida por link vem sem a fila, então sem o botão. Para trocar ali, vale o caminho de hoje (tirar e adicionar).

### Se houver menos questões que o pedido

- **Achou algumas (ex.: 6 de 10):** monta com as 6, avisa com o texto da tabela e não mostra "Trocar por outra" (não há reserva). O professor completa pelo banco, se quiser.
- **Não achou nenhuma:** a janela continua aberta com a mensagem, e os campos ficam como estavam para corrigir.
- Caso real medido no acervo: `probabilidade` + Fundamental tem 1 questão.

### Se já houver uma lista em andamento

Com a lista vazia (caso da T1), monta direto. Com questões na lista, pergunta antes, reaproveitando a janela que o link recebido já usa:

```
┌─────────────────────────────────────┐
│ Montar uma prova nova?            X │
│                                     │
│ Você já tem uma lista em andamento  │
│ com 5 questões. Ela será trocada    │
│ pela prova nova.                    │
│                                     │
│ [       Montar a prova nova       ] │
│ [   Continuar com a minha lista   ] │
└─────────────────────────────────────┘
```

### Como desfazer

- **A prova inteira:** "Desfazer" no aviso (6 segundos) devolve a lista como estava antes, com o título anterior. Depois disso, "Criar outra lista" (que já existe) ou tirar as questões.
- **Uma troca:** "Desfazer" no aviso "Questão trocada." devolve a questão anterior ao mesmo lugar.
- Montar de novo com os mesmos campos dá a mesma prova: não há como "perder" a sugestão.

### O que o servidor precisa

**Um endpoint novo de sugestão.** Reaproveitar `/api/questions` não serve: ele devolve páginas na ordem da prova, e para espalhar por ano, tirar texto-base repetido e montar a reserva o celular teria de baixar todas as páginas da busca.

- `GET /api/suggest?q=probabilidade&level=medio&n=10` (nome fora de `/api/questions/…`, que já é a rota de questão por código).
- Resposta: `items` (as N questões completas, como a busca devolve), `spare` (até 30 códigos da reserva, em ordem), `lead` (a área, quando há) e `total` (quantas candidatas existiam).
- Em `server/store.mjs`, uma função `suggest` ao lado de `questions`, reaproveitando o que já está lá: a busca por texto (`question_search`), `filterWhere` para o nível, o `GROUP` das provas e a regra do `lead`. O que é novo: a condição "sem aviso de qualidade" (`qualityWarnings` vazio), a numeração por prova e ano (`ROW_NUMBER() OVER (PARTITION BY prova, ano)`) e o corte de texto-base repetido.
- Nada muda no banco de dados nem na carga do acervo.

### O que reaproveita no app

- `.modal`, `form-label` e os três botões de nível do ciclo 3 (mesmo componente, mesmos nomes).
- `setList`, `showList`, o aviso com `undo` e "Desfazer", a janela de "lista em andamento" do link recebido.
- `save-button` para a entrada e para "Trocar por outra". Nenhum estilo novo além da fileira de quatro botões de quantidade, igual à de nível.

### Toques, passo a passo

| #   | Passo                                             | Toques |
| --- | ------------------------------------------------- | ------ |
| 1   | "Montar prova para mim"                           | 1      |
| 2   | Assunto: `probabilidade`                          | 1      |
| —   | Nível: Médio já marcado                           | 0      |
| —   | Quantas: 10 já marcado                            | 0      |
| 3   | "Montar prova" (a folha abre com 10 e com título) | 1      |
| 4   | "Cabeçalho e instruções"                          | 1      |
| 5–7 | Professor(a), Escola, Turma                       | 3      |
| 8   | "Concluir"                                        | 1      |
| 9   | "Visualizar e imprimir"                           | 1      |
| 10  | "Imprimir / salvar PDF"                           | 1      |
|     | **Total**                                         | **10** |

- **T1: 23 → 10.** A meta era no máximo 10; fecha em cima dela, sem folga.
- A partir da segunda lista no mesmo aparelho (cabeçalho lembrado): **8**.
- Cada "Trocar por outra" custa +1. O roteiro não pede troca; um professor real vai usar algumas.
- **Do que os 10 dependem:** do título automático (se o QA digitar o título, 11) e de "Médio" já vir marcado (se o padrão for "nenhum nível", 11). Se o hub não aceitar um dos dois padrões, a T1 fica em 11.
- O roteiro da T1 precisa ser reescrito pelo QA para este caminho; o critério de conclusão é o mesmo (prévia com escola, título, professor, turma e 10 questões).

O que o professor perde em relação a escolher uma a uma: ele não leu os cartões antes. Por isso a frase na folha manda conferir, e por isso questão com aviso de qualidade não entra. Os 10 toques são o custo de **montar**; conferir é leitura, e trocar é 1 toque por questão.

### O que NÃO fazer

- **Escolher por dificuldade ou por série, ou escrever "equilibrada", "nível médio de dificuldade", "para o 2º ano".** O dado não existe.
- **Sortear.** A mesma busca tem de dar a mesma prova; sorteio parece defeito para quem monta duas vezes.
- **"Montar de novo" / "Sugerir outras 10".** O "Trocar por outra" já resolve uma a uma.
- **Campo de número livre** para a quantidade. Quatro botões.
- **Quarto campo** (área, ano, prova, "com figura"). Quem quer esse controle usa a busca e os filtros.
- **Segunda entrada** (na folha da lista vazia, nos filtros, na aba "Listas").
- **Incluir questão com aviso** para completar a quantidade. Melhor 6 boas e o aviso de que achou 6.
- **Cabeçalho dentro da mesma janela.** Tiraria 2 toques e misturaria "o que buscar" com "o que imprimir"; fica para depois, se a meta apertar.
- **Imprimir direto, pulando a prévia.** A prévia é onde o professor vê o que vai sair.
- **Mostrar na tela a regra inteira** (seis passos). Uma frase.
- **Guardar a fila de reserva no servidor.**

---

## 2. Não dá para apagar uma lista salva (T4)

### Mudança mínima

Um botão **"Apagar"** em cada linha de "Minhas listas". Ao tocar, a própria linha pergunta, sem abrir outra janela. Um segundo toque confirma.

A API já existe (`DELETE /api/lists/:id`, `server/app.mjs:133`) e só apaga lista de quem a salvou. Nada muda no servidor.

### Onde fica e como evita o engano

"Apagar" fica **embaixo do nome da lista, à esquerda**, pequeno e sem destaque. "Abrir" continua à direita, grande. Os dois não ficam lado a lado, então quem mira em "Abrir" não acerta "Apagar".

```
┌─────────────────────────────────────┐
│ Minhas listas                     X │
│                                     │
│ Salvas no servidor e ligadas a este │
│ navegador: outro navegador ou       │
│ dispositivo não vê estas listas.    │
│                                     │
│ QA ciclo 4 - Energia      [Abrir →] │
│ 5 questões · salva hoje às 18:24    │
│ Apagar                              │
│ ─────────────────────────────────── │
│ Prova de Probabilidade    [Abrir →] │
│ 10 questões · salva ontem às 16:10  │
│ Apagar                              │
└─────────────────────────────────────┘
```

Depois de tocar em "Apagar" na primeira lista, só aquela linha muda:

```
┌─────────────────────────────────────┐
│ Minhas listas                     X │
│                                     │
│ QA ciclo 4 - Energia                │
│ Apagar esta lista? Ela não volta.   │
│ [ Não apagar ]        [ Apagar ]    │
│ ─────────────────────────────────── │
│ Prova de Probabilidade    [Abrir →] │
│ 10 questões · salva ontem às 16:10  │
│ Apagar                              │
└─────────────────────────────────────┘
```

O detalhe que protege do engano: **"Não apagar" nasce embaixo do dedo** (à esquerda, onde estava "Apagar"), e o "Apagar" que vale fica do outro lado. Um toque duplo sem querer cai em "Não apagar".

### Textos exatos

| Onde                            | Texto                                            |
| ------------------------------- | ------------------------------------------------ |
| Botão na linha                  | **Apagar**                                       |
| Pergunta na linha               | **Apagar esta lista? Ela não volta.**            |
| Botões da pergunta              | **Não apagar** (esquerda) e **Apagar** (direita) |
| Aviso depois de apagar          | **Lista apagada.**                               |
| Quando a última lista é apagada | Você ainda não salvou nenhuma lista. (o de hoje) |
| Se o servidor não responder     | Não foi possível apagar. Tente de novo.          |

### O que acontece ao tocar

1. **"Apagar":** a linha vira a pergunta. Nada é apagado ainda. Só uma linha fica em pergunta por vez; tocar em "Apagar" de outra lista devolve a primeira ao normal.
2. **"Não apagar"**, fechar a janela ou tocar fora: a linha volta ao normal.
3. **"Apagar" da pergunta:** o app chama o servidor, a linha some e aparece "Lista apagada." no topo da tela.
4. **Se a lista apagada é a que está aberta na folha:** as questões continuam na tela como rascunho, só deixam de estar ligadas à lista salva. O próximo "Salvar lista" cria uma lista nova. Sem esse cuidado, o próximo "Salvar lista" tentaria atualizar uma lista que não existe mais e daria "Lista não encontrada".

### Por que confirmação e não "Desfazer"

Avaliei apagar com um toque e oferecer "Desfazer" no aviso, como nas questões. Descartei por três motivos:

- O aviso dura 6 segundos. Para quem lê devagar, a prova da semana some antes de ele entender o que tocou.
- Desfazer de verdade pediria recriar a lista no servidor (ela voltaria com outra data) ou atrasar o apagar por baixo dos panos. Os dois são mais código e mais jeito de dar errado.
- Apagar lista é raro e não tem volta. O segundo toque aqui não é à toa: é o único que protege a prova.

O toque à toa que a proposta evita é o de uma janela de confirmação separada, com título e "X" para fechar.

### O que reaproveita

- `.saved-row` e `text-button` (`src/main.jsx:2300-2320`); a pergunta usa `save-button` para "Não apagar" e o estilo de alerta que o app já tem para "Apagar".
- `api` com `method: "DELETE"` e `setSaved` para tirar a linha.
- O aviso no topo (`toast top`) quando há janela aberta.

### Toques

- **T4:** 19 → **19**. A limpeza (passo 8) fica fora da medição.
- **Limpeza pela tela:** aba "Listas" (1) + "Apagar" (1) + "Apagar" (1) = 3 toques. O passo 8 do roteiro deixa de precisar da API.

### O que NÃO fazer

- **Janela de confirmação separada.**
- **Ícone de lixeira sem texto**, ou arrastar a linha para apagar.
- **"Apagar" ao lado de "Abrir"**, ou em vermelho chamativo antes da pergunta.
- **Apagar várias de uma vez**, "Apagar todas", caixas de marcar.
- **Lixeira, "listas apagadas", restaurar.**
- **Renomear, duplicar, ordenar.** Nenhuma tarefa pede.
- **Digitar o nome da lista para confirmar.**
- **"Apagar" dentro da folha da lista aberta.** Um lugar só, onde as listas salvas estão.

---

## 3. O filtro de figura não chega na disciplina (T6)

### O que acontece hoje

2019 + "Só questões com figura" dá 146 questões. A ordem é a da prova, e a primeira página tem 9 de Linguagens e 3 de Ciências humanas; Ciências da natureza começa no cartão 35 e Matemática no 60 (lido da busca pública em 2026-12-07). Para ver Matemática é preciso voltar aos filtros: abrir o seletor de área, escolher, "Ver N" (+3 toques, com os filtros já abertos; 4 a partir dos resultados).

A linha "Ver só as de:" do ciclo 3 não aparece aqui: ela só existe quando há texto na busca e uma área dominante (`server/store.mjs`, condição `terms.length && !params.discipline`).

### Mudança mínima

Reaproveitar a mesma linha, com a mesma aparência e o mesmo comportamento: **quando há filtro ativo, nenhuma área escolhida e o resultado tem mais de uma área, a tela mostra "Ver só as de:" com um botão por área.**

O que **não** muda: a ordem dos cartões. Sem texto na busca continua valendo a ordem da prova, que é a que o professor espera num simulado (T2) e ao folhear um ano (T6). Aqui só entram os botões, não a ordenação.

```
┌─────────────────────────────────────┐
│ [≡ Filtros 2]          146 questões │
│                                     │
│ 146 questões encontradas            │
│ Ver só as de:                       │
│ [Ciências da natureza] [Matemática] │
│ [Linguagens] [Ciências humanas]     │
│ ┌─────────────────────────────────┐ │
│ │ + Adicionar as 12 desta página  │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ [Linguagens]       [Com figura] │ │
│ │ ENEM 2019 • Questão 6           │ │
│ │ ┌───────────┐                   │ │
│ │ │ (figura)  │                   │ │
│ │ └───────────┘                   │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

Depois de tocar em "Matemática":

```
┌─────────────────────────────────────┐
│ [≡ Filtros 3]           37 questões │
│                                     │
│ 37 questões encontradas             │
│ Só as de Matemática.                │
│ [Ver todas as áreas]                │
│ ┌─────────────────────────────────┐ │
│ │ + Adicionar as 12 desta página  │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ [Matemática]       [Com figura] │ │
│ │ ENEM 2019 • Questão 136         │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

### Textos exatos

| Situação                                            | Texto                                                   |
| --------------------------------------------------- | ------------------------------------------------------- |
| Só filtros, sem área, mais de uma área no resultado | **Ver só as de:** + um botão por área (até quatro)      |
| Texto na busca com área dominante (como hoje)       | Primeiro as de Matemática. Ver só as de: + botões       |
| Área escolhida, com texto ou com outro filtro ativo | **Só as de Matemática.** + botão **Ver todas as áreas** |

Os botões vêm na ordem de quantidade (a área com mais questões primeiro) e levam o nome da área igual ao do cartão.

### O que acontece ao tocar

Igual ao ciclo 3: o botão aplica o filtro de área, volta para a página 1 e soma 1 ao número ao lado de "Filtros". "Ver todas as áreas" tira o filtro de área e devolve a tela anterior. Os outros filtros (ano, figura) ficam como estavam.

### Onde aparece e onde não

- **Aparece:** T6 nos dois passos (só ano; ano + figura), e em qualquer busca só por filtros sem área (por prova, por nível).
- **Não aparece:** na tela inicial sem busca nem filtro (mesma regra do botão em massa); quando o resultado só tem uma área; quando a área já foi escolhida (aí aparece "Só as de…").
- **Efeito na T2:** o roteiro escolhe área e prova nos filtros, então a T2 passa a mostrar "Só as de Ciências da natureza. [Ver todas as áreas]" acima dos cartões. É uma linha a mais, sem toque. Se incomodar, a alternativa é mostrar o "Só as de…" apenas quando a área veio de um botão da linha; custa guardar de onde veio a escolha.

### O que muda no código

- `server/store.mjs` (`questions`): a consulta por grupo de prova e área, que hoje só roda com texto, passa a rodar também quando há algum filtro e nenhuma área. `lead` continua sendo eleito só com texto (a ordenação não muda). `others` passa a vir também sem `lead`: nesse caso, as áreas do primeiro grupo de prova, até quatro.
- `src/main.jsx:1709-1738`: a linha mostra "Ver só as de:" quando há `others` sem `lead`; e "Só as de…" quando há área escolhida e texto **ou outro filtro**.
- Nenhum estilo novo.

### Toques

- **Pela regra de corte:** esta proposta não mexe no placar como ele é medido. Mantive porque destrava o passo 4 do roteiro, que o QA contorna há três ciclos; se o hub quiser só o que mexe no placar, é a primeira a cortar.
- **T6 como o QA mede hoje:** **9**, sem mudança. Há três ciclos o QA abre "o último cartão" (Ciências humanas) porque não há Ciências da natureza nem Matemática na primeira página.
- **T6 pelo passo 4 à risca** ("primeiro cartão de Ciências da natureza ou Matemática"): hoje 9 + 3 = 12; com a linha, 9 + 1 = **10**. Sugiro ao QA seguir o passo 4 pela linha e anotar a mudança.
- Se o roteiro também enxugar os 2 toques de abrir e fechar a questão, que o selo e a miniatura já respondem (nota do QA), a T6 fica em 8.

### O que NÃO fazer

- **Ordenar por área quando só há filtros.** Mudaria a primeira página da T2 e a ordem da prova.
- **Pôr Matemática ou Ciências da natureza na frente quando "figura" está ligado.** É palpite de que figura é coisa de exatas; charge e mapa são figura.
- **Filtro de área repetido fora da folha de filtros** como menu fixo.
- **Contagem nos botões.** Mesmo motivo do ciclo 3: a conta é do primeiro grupo de prova e o filtro vale para todos.
- **Botões para as dezenas de disciplinas de concurso.** Até quatro, do primeiro grupo de prova.
- **Mostrar a linha na tela inicial.**

---

## 4. "Começar uma lista vazia" deixa a folha vazia aberta (fora das âncoras)

### Vale mexer?

Vale, porque custa uma linha, e com a proposta 1 passa a pesar mais: a folha vazia aberta cobre o botão "Montar prova para mim", que é a entrada da segunda prova. Também fecha o que o ciclo 3 abriu: o cabeçalho lembrado só rende a partir da segunda lista, e é exatamente no começo da segunda lista que a pessoa fica olhando uma folha vazia que diz "Toque em Adicionar numa questão", com as questões escondidas atrás dela. Não vale mais do que isso: foi visto uma vez e não entra no placar.

### Mudança mínima

Os dois botões da janela "Criar outra lista?" ("Salvar e criar outra lista" e "Começar uma lista vazia") passam a **fechar a folha da lista**, deixando a pessoa no banco de questões, e mostram um aviso.

```
┌─────────────────────────────────────┐
│ [🔍 Busque por assunto, #hashtag… ] │
│ [≡ Filtros]         21.661 questões │
│ Explore conexões  [#meio-ambiente]  │
│ [#energia] [#tecnologia] ...        │
│ ┌─────────────────────────────────┐ │
│ │ [Linguagens]                    │ │
│ │ ENEM 2023 • Questão 1           │ │
│ │ Ver questão →     [+ Adicionar] │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ ✓ Lista nova. Escolha as        │ │
│ │   questões.                     │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

Texto exato do aviso: **Lista nova. Escolha as questões.**

A busca e os filtros que estavam na tela continuam como estavam.

### O que reaproveita

`setListOpen(false)` e `setNotice` nos dois `onClick` da janela (`src/main.jsx:2376-2396`).

### Toques

Segunda lista no mesmo aparelho: 1 toque a menos (não é mais preciso fechar a folha). Nenhuma tarefa-âncora muda.

### O que NÃO fazer

- **Limpar a busca e os filtros** ao criar a lista nova.
- **Levar a pessoa para uma tela de "nova lista"** com título e cabeçalho antes das questões.
- **Mudar os textos da janela "Criar outra lista?".**

---

## Placar esperado

| Tarefa                                | Hoje | Proposta | De onde vem                                                       |
| ------------------------------------- | ---- | -------- | ----------------------------------------------------------------- |
| T1 Prova de 10 questões com cabeçalho | 23   | **10**   | Proposta 1 (11 se o título ou o nível não vierem preenchidos)     |
| T2 Simulado do ENEM de uma área       | 11   | 11       | Sem mudança de toque (ganha uma linha de texto, proposta 3)       |
| T3 Lista com gabarito no final        | 12   | 12       | Sem mudança                                                       |
| T4 Reabrir lista e trocar 2 questões  | 19   | 19       | Proposta 2 tira a API da limpeza, que não é medida                |
| T5 Mandar a lista para um colega      | 8    | 8        | Sem mudança                                                       |
| T6 Achar por figura e por ano         | 9    | 9        | Proposta 3: 10 se o QA passar a seguir o passo 4 (hoje seriam 12) |

Fora da tabela, e não pedido: a T3 (lista de 5 com gabarito) poderia usar a mesma janela com "5" marcado. Não contei porque o roteiro da T3 parte de um chip e o hub pediu o salto na T1.

## Ordem sugerida

1. **Proposta 1** (Montar prova para mim): servidor primeiro (`/api/suggest`), depois a janela, depois "Trocar por outra". É o único item que mexe no placar.
2. **Proposta 2** (apagar lista): só no app.
3. **Proposta 4** (fechar a folha): uma linha; vai junto com a 1, porque a folha vazia aberta cobre o botão de entrada.
4. **Proposta 3** (linha das áreas com filtros): mexe no servidor e não mexe no placar; a primeira a cortar se o ciclo apertar.

## Não verificado

- Nada foi implementado nem jogado. A simulação do critério foi feita num script sobre `data/bank.json`, com uma busca de palavra aproximada à do servidor, não com o servidor.
- Quais são exatamente as 10 questões sugeridas para `probabilidade` + Médio, e se todas tratam mesmo de probabilidade: o critério acha a palavra no texto, como a busca de hoje.
- Tempo do endpoint de sugestão no servidor de produção (1 vCPU) em assuntos com milhares de resultados.
- Se a fila de 30 basta para uma prova de 20 questões com muitas trocas.
- Largura de "Trocar por outra" e altura de cada questão na folha da lista com o botão a mais (a lista de 10 fica mais comprida).
- Se a regra do texto-base (mesmo texto na mesma prova) pega textos quase iguais com diferença de espaços ou pontuação.
- Contagem dos avisos (5.462 com algum aviso, 548 anuladas) feita no `data/bank.json` local; o site pode estar em outra versão do acervo.
- Altura da linha "Ver só as de:" com quatro botões em 390px, e a linha "Só as de…" na T2: descritas, não vistas.
- Custo da consulta por área em buscas só por filtro com muitos resultados (por exemplo, só "Superior").
- Se "Lista apagada." no topo fica legível com a janela "Minhas listas" aberta.
- Contagens de 2019 com figura (146; Linguagens 27, Ciências humanas 25, Ciências da natureza 50, Matemática 37) lidas da busca pública do site em 2026-12-07.
