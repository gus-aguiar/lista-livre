# Placar do ciclo de usabilidade

Antes e depois de cada ciclo, nas seis tarefas-âncora do [estatuto](ESTATUTO.md). Celular emulado 390x844; segundos de relógio de automação.

Os relatórios completos de cada ciclo ficam em `docs/ui/qa/`.

## Ciclo 1

Medido em 2026-12-07: [antes](qa/ciclo-1.md), [proposta do designer](qa/proposta-ciclo-1.md), [depois](qa/ciclo-1-depois.md), [roteiro](qa/roteiro-ancoras.md).

| Tarefa                                | Concluiu (antes → depois) | Toques (antes → depois) |
| ------------------------------------- | ------------------------- | ----------------------- |
| T1 Prova de 10 questões com cabeçalho | sim → sim                 | 25 → 25                 |
| T2 Simulado do ENEM de uma área       | sim → sim                 | 23 → 22                 |
| T3 Lista com gabarito no final        | sim → sim                 | 12 → 12                 |
| T4 Reabrir lista e trocar 2 questões  | sim → sim                 | 20 → 20                 |
| T5 Mandar a lista para um colega      | parcial → **sim**         | 8 → 8                   |
| T6 Achar por figura e por ano         | parcial → **sim**         | 9 → 9                   |

Os segundos ficaram de fora deste placar: o roteiro de automação do QA foi reescrito entre as duas medições, com esperas mais curtas, então a queda (37 → 27 s na T1, por exemplo) não pode ser atribuída ao app. Os toques são comparáveis.

O que entrou no ciclo:

| Fricção da linha de base                        | Mudança                                                               | Resultado                                                                                                                    |
| ----------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| T5 não fechava dentro do app                    | Botão "Enviar para um colega", com link que carrega a lista (#150)    | T5 concluída; a folha de compartilhar de um aparelho real não foi verificada                                                 |
| T6 sem filtro nem marca de questão com figura   | Caixa "Só questões com figura" e selo "Com figura" no cartão (#149)   | T6 concluída; o selo conferiu em 30 de 30 cartões abertos                                                                    |
| Servidor fora (502) por segundos na atualização | A busca mostra "Atualizando…" e volta sozinha por até 1 minuto (#151) | Não verificado em queda real (não houve nenhuma na rodada); com 502 simulado, voltou sozinha, sem toque. T2: 1 toque a menos |

Fricção nova criada pelo próprio ciclo: em lista longa, "Enviar para um colega" fica fora da tela (com 12 questões, a 1.778 px numa tela de 844), enquanto "Visualizar e imprimir" é fixo.

As três piores que sobram e abrem o ciclo 2:

1. T2: o simulado se monta uma questão por vez (12 dos 22 toques).
2. T1 e T3: a busca por assunto traz questões de outras áreas (5 de 24 em "probabilidade", 4 de 12 em `#porcentagem`).
3. T4: "Abrir" uma lista salva não mostra a lista (1 toque a mais em "Ver lista") e a lista salva não tem data.

## Ciclo 2

Medido em 2026-12-07: [proposta do designer](qa/proposta-ciclo-2.md), [relatório do QA](qa/ciclo-2.md). "Antes" é a medição "depois" do ciclo 1. Desta vez o QA usou o mesmo roteiro de automação e as mesmas esperas nas duas medições, então os segundos entram; continuam sendo relógio de automação, não tempo de uma pessoa.

| Tarefa                                | Concluiu (antes → depois) | Toques (antes → depois) | Segundos (antes → depois) |
| ------------------------------------- | ------------------------- | ----------------------- | ------------------------- |
| T1 Prova de 10 questões com cabeçalho | sim → sim                 | 25 → 24                 | 27 → 23                   |
| T2 Simulado do ENEM de uma área       | sim → sim                 | 22 → **11**             | 20 → 13                   |
| T3 Lista com gabarito no final        | sim → sim                 | 12 → 12                 | 13 → 14                   |
| T4 Reabrir lista e trocar 2 questões  | sim → sim                 | 20 → 19                 | 24 → 23                   |
| T5 Mandar a lista para um colega      | sim → sim                 | 8 → 8                   | 8 → 9                     |
| T6 Achar por figura e por ano         | sim → sim                 | 9 → 9                   | 10 → 11                   |

Na T1 a lista de questões do roteiro mudou (a regra do roteiro é a mesma; a ordem da busca é que mudou), e isso está anotado no roteiro. O segundo a mais em T3, T5 e T6 é oscilação de rede, segundo o QA.

O que entrou no ciclo:

| Fricção                                               | Mudança                                                                       | Resultado                                                                                        |
| ----------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| T2: simulado montado uma questão por vez              | Botão "Adicionar as 12 desta página", com "Desfazer" (#154)                   | 11 toques a menos na T2                                                                          |
| T1 e T3: busca por assunto trazia outras áreas        | A área dominante vem primeiro, sem esconder as outras (#155)                  | "probabilidade": 24 de 24 primeiros cartões de Matemática (antes, 5 fora); 1 toque a menos na T1 |
| T4: "Abrir" não mostrava a lista; lista sem data      | "Abrir" mostra a folha da lista; a lista salva mostra quando foi salva (#153) | 1 toque a menos na T4                                                                            |
| T5: "Enviar para um colega" fora da tela (do ciclo 1) | "Salvar lista" e "Enviar para um colega" no rodapé fixo; aviso no topo (#153) | Com 12 questões o botão fica a 783 px (antes, 1.778); toques iguais, some a rolagem              |

Fricção nova criada pelo próprio ciclo: com a área dominante na frente, as outras áreas ficam longe e sem atalho. Em `#energia`, a primeira questão fora de Ciências da natureza só aparece na página 10 de 49; a linha de aviso não é tocável. Não custou toque em tarefa-âncora nesta rodada.

As três piores que sobram e abrem o ciclo 3:

1. T1: a prova de 10 ainda pede 10 toques de "Adicionar" e 5 de cabeçalho; o botão em massa só oferece a página inteira (12).
2. Outras áreas longe e sem atalho depois da ordenação (a fricção nova acima).
3. T1: não há filtro de série, só de nível.

Não verificado nos dois ciclos: a folha de compartilhar de um aparelho real, uma queda real do servidor, a data de uma lista salva em outro dia.

## Ciclo 3

Medido em 2026-12-07, numa rodada única no fim do ciclo: [proposta do designer](qa/proposta-ciclo-3.md), [relatório do QA](qa/ciclo-3.md). "Antes" é a medição "depois" do ciclo 2; mesmo roteiro de automação e mesmas esperas.

| Tarefa                                | Concluiu (antes → depois) | Toques (antes → depois) | Segundos (antes → depois) |
| ------------------------------------- | ------------------------- | ----------------------- | ------------------------- |
| T1 Prova de 10 questões com cabeçalho | sim → sim                 | 24 → 23                 | 23 → 22                   |
| T2 Simulado do ENEM de uma área       | sim → sim                 | 11 → 11                 | 13 → 12                   |
| T3 Lista com gabarito no final        | sim → sim                 | 12 → 12                 | 14 → 13                   |
| T4 Reabrir lista e trocar 2 questões  | sim → sim                 | 19 → 19                 | 23 → 23                   |
| T5 Mandar a lista para um colega      | sim → sim                 | 8 → 8                   | 9 → 8                     |
| T6 Achar por figura e por ano         | sim → sim                 | 9 → 9                   | 11 → 10                   |

As diferenças de 1 segundo em T2, T3, T5 e T6 são oscilação de rede, segundo o QA.

O que entrou no ciclo (#160):

| Fricção                                              | Mudança                                                                       | Resultado                                                                                                 |
| ---------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| T1: sem filtro de série (o acervo não tem esse dado) | Legenda "as provas não dizem a série" e nível em três botões                  | 1 toque a menos na T1; a tela responde à dúvida                                                           |
| Outras áreas longe depois da ordenação do ciclo 2    | "Ver só as de:" com botões das outras áreas; "Ver todas as áreas" para voltar | Chegar a outra área caiu de 4 toques para 1; não muda toque de tarefa-âncora                              |
| T1: 5 toques de cabeçalho em toda lista              | Professor(a) e Escola lembrados no aparelho; selo "falta a turma"             | Na segunda lista o cabeçalho custa 3 toques em vez de 5; a T1 medida começa em aba limpa e continua com 5 |

O QA não encontrou fricção nova criada pelas mudanças deste ciclo.

As três piores que sobram e abrem o ciclo 4:

1. T1: a prova de 10 ainda pede 10 toques de "Adicionar" (10 dos 23); o botão em massa só oferece a página inteira.
2. T4: não dá para apagar uma lista salva; "Minhas listas" só tem "Abrir".
3. T6: o filtro de figura não chega na disciplina sem somar o filtro de área (3 toques a mais para Matemática).

Não verificado (rodada única): casos de borda, compartilhar real do aparelho, queda real do servidor, cabeçalho lembrado depois de fechar o navegador.

## Ciclo 4

Medido em 2026-12-07, numa rodada única no fim do ciclo: [proposta do designer](qa/proposta-ciclo-4.md), [relatório do QA](qa/ciclo-4.md). Por decisão do hub, este ciclo trocou o aparar de toques por um salto na T1 ("Montar prova para mim") e o roteiro da T1 mudou em dois pontos: usa o caminho novo e ganhou uma segunda lista na mesma aba, para o cabeçalho lembrado aparecer. O roteiro antigo da T1 ficou guardado em `qa/roteiro-ancoras.md`.

| Tarefa                                       | Concluiu (antes → depois) | Toques (antes → depois) | Segundos (antes → depois) |
| -------------------------------------------- | ------------------------- | ----------------------- | ------------------------- |
| T1 Prova de 10 questões com cabeçalho        | sim → sim                 | 23 → **10**             | 22 → 10 (não comparável)  |
| T1 Segunda prova na mesma aba (medição nova) | não existia → sim         | — → 11                  | — → 12                    |
| T2 Simulado do ENEM de uma área              | sim → sim                 | 11 → 11                 | 12 → 12                   |
| T3 Lista com gabarito no final               | sim → sim                 | 12 → 12                 | 13 → 13                   |
| T4 Reabrir lista e trocar 2 questões         | sim → sim                 | 19 → 19                 | 23 → 23                   |
| T5 Mandar a lista para um colega             | sim → sim                 | 8 → 8                   | 8 → 8                     |
| T6 Achar por figura e por ano                | sim → sim                 | 9 → 9                   | 10 → 10                   |

Os segundos da T1 não são comparáveis, porque o roteiro e o script da T1 são novos. Na segunda prova, 3 dos 11 toques são para chegar à lista vazia e o cabeçalho custa 3 (só a turma).

O que entrou no ciclo (#163, #164):

| Fricção                                          | Mudança                                                                                                 | Resultado                                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| T1: 10 toques de "Adicionar" numa prova de 10    | "Montar prova para mim": assunto, nível e quantidade; sugere as questões de uma vez; "Trocar por outra" | T1 de 23 para 10 toques (meta do hub: no máximo 10) |
| T4: não dava para apagar uma lista salva         | "Apagar" em "Minhas listas", com pergunta na própria linha                                              | Limpeza pela tela em 3 toques; antes, só pela API   |
| "Começar uma lista vazia" deixava a folha aberta | A folha fecha e avisa "Lista nova. Escolha as questões."                                                | Confirmado pelo QA                                  |

O que o QA achou das questões sugeridas, lendo como leigo:

- "probabilidade": as 10 são de Matemática, todas do assunto, nenhuma repetida, uma por ano de 2023 a 2014. Ele imprimiria depois de conferir as figuras (4 das 10 dependem de figura ou tabela; não conferiu figura por figura).
- "porcentagem" (só leu): 7 de 10 no ponto; 3 fora do tom (duas de juros compostos e uma de expressão algébrica), que ele trocaria.
- "Trocar por outra", duas vezes: as substitutas eram do assunto e serviam; vêm de anos mais antigos.

O critério da sugestão não usa dificuldade nem série, porque o acervo não tem esses dados: as questões variam em ano e prova.

Depois da rodada, o validador final reprovou dois pontos, corrigidos no #164: o aviso de uma ação anterior cobria a pergunta de "Apagar esta lista?", e a questão que começa por figura ficava sem trecho de enunciado na folha (o QA viu o mesmo). O #164 não foi medido pelo QA.

As três piores que sobram:

1. T1 (nova): conferir a prova montada exige ir e voltar entre a folha e a prévia; a folha mostra cerca de 35 caracteres por questão e o "Trocar por outra" fica na folha.
2. T1: o cabeçalho custa 5 dos 10 toques da primeira prova.
3. T1: chegar a uma segunda prova custa 3 toques antes de começar.

Não verificado (rodada única): montar com 5, 15 ou 20 questões, outros níveis, assunto sem questões, montar com lista em andamento, "Desfazer", "Não apagar".

## Ciclo 5

Medido em 2026-12-07, no fim do ciclo: [proposta do designer](qa/proposta-ciclo-5.md), [relatório do QA](qa/ciclo-5.md). O ciclo mexeu só na T1. T2 a T6 foram jogadas uma vez; a T1 foi jogada duas vezes, porque na primeira a automação do QA errou um seletor no meio da segunda prova (a primeira prova dessa tentativa já tinha dado os mesmos 8 toques).

| Tarefa                                | Concluiu (antes → depois) | Toques (antes → depois) | Segundos (antes → depois) |
| ------------------------------------- | ------------------------- | ----------------------- | ------------------------- |
| T1 Prova de 10 questões com cabeçalho | sim → sim                 | 10 → **8**              | 10 → 9                    |
| T1 Segunda prova na mesma aba         | sim → sim                 | 11 → **6**              | 12 → 8                    |
| T2 Simulado do ENEM de uma área       | sim → sim                 | 11 → 11                 | 12 → 12                   |
| T3 Lista com gabarito no final        | sim → sim                 | 12 → 12                 | 13 → 13                   |
| T4 Reabrir lista e trocar 2 questões  | sim → sim                 | 19 → 19                 | 23 → 23                   |
| T5 Mandar a lista para um colega      | sim → sim                 | 8 → 8                   | 8 → 8                     |
| T6 Achar por figura e por ano         | sim → sim                 | 9 → 9                   | 10 → 10                   |

A regra de pausa do hub (menos de 2 toques na T1) não foi acionada: 2 toques a menos na primeira prova e 5 na segunda.

O que entrou no ciclo (#166, #167):

| Fricção                                                  | Mudança                                                                                            | Resultado                                                                                                               |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Conferir a prova exigia ir e voltar entre folha e prévia | A prova montada abre na folha com as questões inteiras e "Trocar por outra" em cada uma            | Dá para conferir sem abrir a prévia; a folha fica com cerca de 13 telas, mas "Visualizar e imprimir" segue fixo         |
| Sugestões fora do tom                                    | Primeiro as que trazem a palavra do assunto no enunciado; cada questão diz por que entrou          | Em "porcentagem", as 3 fora do tom do ciclo 4 saíram; 8 de 10 trazem a palavra e 2 vêm marcadas (o QA manteria as duas) |
| Cabeçalho custava 5 toques                               | Professor(a), Escola e Turma dentro da janela "Montar prova para mim"; turmas recentes como botões | 3 toques na primeira prova (são três campos) e 1 na segunda                                                             |
| Segunda prova custava 3 toques antes de começar          | "Montar outra prova" na barra da prévia; a prova anterior é guardada em "Listas"                   | Segunda prova de 11 para 6 toques                                                                                       |

Efeitos colaterais vistos pelo QA: a prova deixou de ser "uma por ano" (a janela ainda dizia "anos diferentes"; frase corrigida depois, no #170); as provas guardadas sozinhas se acumulam em "Listas" (3 toques para apagar cada).

Depois da rodada, o validador final reprovou um ponto, corrigido no #169 e não medido pelo QA: o aviso "Prova montada…" cobria a barra da prévia e escondia "Montar outra prova".

As três piores que sobram:

1. T1: três campos de cabeçalho na primeira prova (3 dos 8 toques); é digitação da primeira vez e some na segunda.
2. T1 (nova): o botão da turma lembrada parece um campo já preenchido, logo acima de "Outra turma".
3. T6: o filtro de figura não chega na disciplina (3 toques a mais pelo filtro de área), igual desde o ciclo 3.

Leitura do QA sobre o placar: T2 a T6 não mudam há três ciclos; o que sobra na T1 é digitação, e as demais fricções são de dúvida ou rolagem, não de toque.

Acumulado desde a linha de base: T1 de 25 para 8 toques (e a segunda prova em 6), T2 de 23 para 11, T4 de 20 para 19, T5 e T6 de parciais para concluídas.

## Ciclo 6

Medido em 2026-12-08, em produção (versão com o #189), no fim do ciclo: [proposta do designer](qa/proposta-ciclo-6.md), [relatório do QA](qa/ciclo-6.md). Rodada única, as seis tarefas uma vez cada. A produção mudou durante a passada (o contador do acervo foi de 22.500 para 22.694) e houve um 502 ao abrir a aba da T5, antes do primeiro toque.

| Tarefa                                | Concluiu (antes → depois) | Toques (antes → depois) | Segundos (antes → depois) |
| ------------------------------------- | ------------------------- | ----------------------- | ------------------------- |
| T1 Prova de 10 questões com cabeçalho | sim → sim                 | 8 → 8                   | 9 → 9                     |
| T1 Segunda prova na mesma aba         | sim → sim                 | 6 → 6                   | 8 → 8                     |
| T2 Simulado do ENEM de uma área       | sim → sim                 | 11 → 11                 | 12 → 12                   |
| T3 Lista com gabarito no final        | sim → sim                 | 12 → 12                 | 13 → 12                   |
| T4 Reabrir lista e trocar 2 questões  | sim → sim                 | 19 → 19                 | 23 → 21                   |
| T5 Mandar a lista para um colega      | sim → sim                 | 8 → 8                   | 8 → 7                     |
| T6 Achar por figura e por ano         | sim → sim                 | 9 (12 à risca) → **10** | 10 → 10                   |

A T6 mudou de medida neste ciclo, por combinação com o orquestrador: passou a seguir o passo 4 à risca (abrir uma questão de Matemática ou Ciências da natureza), pela linha nova "Ver só as de:". Até o ciclo 5 o QA abria um cartão de outra área e contava 9; o mesmo passo à risca custaria 12. As diferenças de 1 a 2 segundos em T3, T4 e T5 são do script do QA, reescrito a cada sessão, não do site.

O que entrou no ciclo:

| Fricção                                             | Mudança                                                                                                         | Resultado                                                                                                 |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| T6: o filtro de figura não chegava na disciplina    | Linha "Ver só as de:" com um botão por área também quando só há filtros                                         | Matemática com figura em 1 toque, no lugar de 3; a linha ocupa 144 px acima dos cartões                   |
| T1: o botão da turma lembrada parecia campo pronto  | Rótulo "Turma (toque para usar)", botão do tamanho do texto; escolhida vira "Turma escolhida" com ✓ e cor lilás | O QA diz que a dúvida saiu; nenhuma turma vem marcada, então montar sem tocar ainda sai sem turma         |
| Provas guardadas sozinhas se acumulavam em "Listas" | Já resolvida no #172 (teto de 3), só conferida agora                                                            | Com 4 guardadas seguidas ficaram 3, com a frase e a marca "guardada sozinha pelo site"; a mais antiga sai |

Vistos uma vez, sem causa conhecida e não reproduzidos: "Imprimir / salvar PDF" desabilitado por mais de 6,5 s depois de "Baixar .docx" (T3), e três toques em "Listas" sem a janela aparecer (T1, fora da contagem). Os dois aconteceram perto das mudanças de produção. Nota do orquestrador: durante a passada houve publicações de acervo às 14:45, 14:47 e 14:49 UTC, e cada uma reinicia o container; o 502 da T5 (14:50:16) vem daí, e o .docx depende de pedidos ao servidor para as figuras. Desde então os lotes são publicados juntos, com menos reinícios.

As três piores que sobram:

1. T1: três campos de cabeçalho na primeira prova (3 dos 8 toques); digitação da primeira vez.
2. T1: montar sem turma não avisa na janela; a folha diz "falta a turma" só depois, e a prévia sai sem a linha.
3. T3: o botão de imprimir travado depois do .docx, se voltar a acontecer fora de deploy.

Leitura do QA: nenhum número de toque caiu como o roteiro mede, como a proposta previa; o ciclo tirou dúvida, não toque. Duas das três piores do ciclo 5 saíram da lista.
