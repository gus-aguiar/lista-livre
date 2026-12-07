# QA de usabilidade no celular — Ciclo 3

- Data: 2026-12-07, entre 21:23 e 21:27 UTC.
- Ambiente: https://lista.72-60-148-65.sslip.io, Chromium/Playwright, 390x844 com toque, aba limpa por tarefa, sem ler o código.
- Roteiro e contagem: [roteiro-ancoras.md](roteiro-ancoras.md). Antes = coluna "depois" de [ciclo-2.md](ciclo-2.md). Proposta: [proposta-ciclo-3.md](proposta-ciclo-3.md). Prints: [prints-ciclo-3/](prints-ciclo-3/) (os cinco `mudanca-*.png` são do orquestrador).
- **Rodada única**, como combinado: cada tarefa foi jogada uma vez. Fora da contagem houve só a verificação do cabeçalho lembrado (pedida) e dois toques na linha das áreas no fim da T3. Não rodei testes de borda nem as revalidações fixas.
- **Quedas do servidor: nenhuma.** Nenhuma resposta 4xx/5xx nem falha de rede.

## Script e segundos

Mesmo script e mesmas esperas do ciclo 2. O que mudou, exatamente:

- **T1**: o passo do nível deixou de ser uma caixa de seleção (2 toques) e virou um toque no botão "Médio", com a mesma espera de 1,2 s. As 10 questões passaram a ser lidas da tela (as 10 primeiras de Matemática, na ordem); deu a mesma lista do ciclo 2.
- **T4**: só o título digitado, de "QA ciclo 1 - Energia" para "QA ciclo 3 - Energia".
- **T2, T3, T5, T6**: nenhuma mudança.

Os segundos são comparáveis com os do ciclo 2.

## (a) Tabela ANTES x DEPOIS

| Tarefa                              | Concluiu antes | Concluiu depois | Toques antes | Toques depois | Seg. antes | Seg. depois | Hesitações / erros depois                                                                                           |
| ----------------------------------- | -------------- | --------------- | ------------ | ------------- | ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------- |
| T1 Prova de 10 questões + cabeçalho | sim            | sim             | 24           | **23**        | 23         | 22          | Nível em 1 toque. A legenda responde à dúvida da série. Continua 1 toque por questão (10) e 5 toques de cabeçalho.  |
| T2 Simulado ENEM de uma área        | sim (12)       | sim (12)        | 11           | 11            | 13         | 12          | Nada mudou no caminho.                                                                                              |
| T3 Lista com gabarito no final      | sim            | sim             | 12           | 12            | 14         | 13          | Nada mudou no caminho. A linha das áreas agora tem botões (não usados na tarefa).                                   |
| T4 Reabrir lista salva e trocar 2   | sim            | sim             | 19           | 19            | 23         | 23          | Nada mudou no caminho. O toque de refazer `#energia` continua à toa.                                                |
| T5 Mandar a lista para um colega    | sim            | sim             | 8            | 8             | 9          | 8           | Nada mudou no caminho. O colega recebeu título e as 3 questões.                                                     |
| T6 Questões com figura e de um ano  | sim            | sim             | 9            | 9             | 11         | 10          | Nada mudou no caminho. De novo, a primeira página de 2019 com figura não tinha Matemática nem Ciências da natureza. |

Notas de contagem:

- T1: mesmas 10 questões do ciclo 2 (ENEM 2023 Q138, Q141, Q143, Q160, Q168; 2022 Q137, Q141; 2021 Q142; 2020 Q142, Q157). Os 12 cartões da primeira página eram de Matemática.
- T2: as 12 questões da primeira página mudaram (agora ENEM 2023 Q91 a Q102, sem saltos; no ciclo 2 faltavam Q93, Q94, Q96, Q97 e Q98). As questões Q93 e Q96, que eu tinha visto com o rótulo "Ciências humanas", aparecem agora como Ciências da natureza.
- T4: 19 toques pelo roteiro; o necessário foi 18. As 2 questões novas foram Q117 e Q118. A lista "QA ciclo 3 - Energia" mostrou "salva hoje às 18:24" e foi apagada no fim (`DELETE` 204, listagem vazia).
- T6: abri o último cartão (Ciências humanas, Q59), como nos ciclos anteriores.
- As diferenças de 1 segundo em T2, T3, T5 e T6 são oscilação de rede; nenhum passo mudou.

## (b) O que cada mudança tirou ou não tirou

### 1. Nível de ensino em botões, com legenda da série (T1) — tirou 1 toque e a dúvida da série

- Observado: nos filtros, "Nível de ensino · as provas não dizem a série", três botões (Fundamental, Médio, Superior) e a frase "Para uma série, escolha o nível e busque pelo assunto da série." Um toque em "Médio" e o botão passou a "Ver 112 questões".
- Tirou: 1 toque da T1 (25 → 24 → 23 em três rodadas) e a pergunta "onde escolho a série?", que vinha desde o ciclo 1. Continua não havendo filtro de série; agora a tela diz por quê e o que fazer.
- Não verificado: se a pessoa lê a legenda (é texto pequeno acima dos botões).
- Print: `T1-02-filtros.png`.

### 2. "Primeiro as de X. Ver só as de:" com botões das outras áreas — tirou a fricção nova N1 do ciclo 2

- Observado em `#porcentagem`: "Primeiro as de Matemática. Ver só as de:" e os botões Ciências da natureza, Linguagens e Ciências humanas. Um toque em "Linguagens" trouxe 10 questões, todas de Linguagens, com a linha "Só as de Linguagens." e "Ver todas as áreas". Um toque em "Ver todas as áreas" devolveu a lista completa com a linha original.
- Tirou: chegar a outra área custa 1 toque (antes, 4 pelos filtros ou 9 trocas de página em `#energia`).
- Ressalva de leitura: na primeira vez, 1,5 s depois de tocar "Ver todas as áreas", minha leitura não achou a linha original; na segunda, com 2,5 s, ela estava lá. Não sei se a tela demora ou se foi a leitura.
- Não usado em nenhuma tarefa-âncora: os toques das seis tarefas não mudam por causa disto.
- Prints: `AREA-01-linha-outras-areas.png`, `AREA-02-so-linguagens.png`, `AREA-03-depois-de-ver-todas.png`.

### 3. Professor(a) e Escola lembrados; selo "falta a turma" — tira 2 toques a partir da segunda lista

- Verificado uma vez, na mesma aba, fora da contagem das tarefas. Na primeira lista preenchi professor, escola e turma. Depois "Criar outra lista" → "Começar uma lista vazia" e adicionei uma questão.
- Na segunda lista o selo diz "falta a turma". Ao abrir o cabeçalho, Professor(a) = "Prof. Teste" e Escola = "Escola Estadual Modelo" já estavam lá; Turma vazia.
- **O cabeçalho custou 3 toques na segunda lista** (abrir, turma, concluir), contra 5 na primeira. O selo voltou a "preenchido" e a prévia saiu com escola, professor e a turma nova.
- Não tirou: nada na T1 medida, que começa em aba limpa e continua com 5 toques de cabeçalho.
- Não verificado: se continua lembrado depois de fechar o navegador ou em outro dia.
- Prints: `CAB-01-criar-outra-lista.png`, `CAB-02-segunda-lista-selo.png`, `CAB-03-segunda-lista-campos.png`.

## (c) Fricções novas criadas pelas mudanças

Não encontrei nenhuma nas seis tarefas.

Uma observação à margem, vista na verificação do cabeçalho e não criada por este ciclo: depois de "Começar uma lista vazia", a folha da lista continua aberta com 0 questões, e é preciso fechá-la (+1 toque) para voltar ao banco e escolher questões.

## (d) Fricções que sobram, ranqueadas (abrem o ciclo 4)

### 1. Prova de 10 questões ainda pede 10 toques de "Adicionar" — T1

- É a maior parcela que sobra na tarefa mais longa (10 de 23 toques). O botão em massa só oferece a página inteira (12); não há como pegar as 10 primeiras.
- Não medido: usar o botão e remover 2 na folha (seriam 3 toques no lugar de 10).
- Print: `T1-04-adicionadas.png`.

### 2. Não dá para apagar lista salva — T4 (limpeza)

- "Minhas listas" continua só com "Abrir". Em três ciclos, a lista de teste só saiu pela API. Listas erradas ou antigas se acumulam para o professor.
- Print: `T4-04-minhas-listas.png`.

### 3. Filtro de figura não chega na disciplina — T6

- 2019 com figura: 146 questões, e a primeira página só tem Linguagens e Ciências humanas. Para ver Matemática é preciso somar o filtro de área (+3 toques: abrir o seletor, escolher, Ver N).
- Não verifiquei se a linha "Ver só as de:" aparece quando só há filtros, sem busca por texto.
- Print: `T6-03-resultados-com-figura.png`.

### 4. Cabeçalho custa 5 toques na primeira lista — T1

- Na segunda lista cai para 3. Na primeira, os três campos são inevitáveis; registro só porque é a segunda maior parcela da T1.

### 5. "Começar uma lista vazia" deixa a folha vazia aberta — fora das âncoras

- +1 toque para fechar. Visto uma vez.

### 6. Recarregar durante uma queda — T4

- Não reproduzido nem verificado desde o ciclo 1.

Saíram da lista: "sem filtro de série" (a legenda responde) e "outras áreas longe, sem atalho" (botões das áreas).

Sobre o roteiro, não sobre o app: a T4 ainda tem 1 toque à toa e a T6 tem 2. Enxugando o roteiro, T4 = 18 e T6 = 7 sem mudança no app.

## Não verificado

- Revalidações fixas do roteiro (prévias curtas, gabarito após recarregar, ENEM 2022 Q141): não rodadas neste ciclo, pela regra de rodada única. O gabarito da T3 saiu com 5 respostas na prévia e o .docx baixou; não abri o .docx nem o PDF desta vez.
- Casos de borda do botão em massa, do envio por link e do 502 simulado: não repetidos.
- Folha de compartilhar real do aparelho; queda real do servidor; recarregar durante queda.
- Cabeçalho lembrado depois de fechar o navegador.
- Linha das áreas quando só há filtros.
- Teclado virtual real, diálogo de impressão do sistema, celular médio real, rede móvel, Safari do iPhone.
