# Placar do ciclo de usabilidade

Antes e depois de cada ciclo, nas seis tarefas-âncora do [estatuto](ESTATUTO.md). Celular emulado 390x844; segundos de relógio de automação.

Os relatórios completos de cada ciclo ficam em `docs/ui/qa/`.

## Ciclo 1

Linha de base, medida em 2026-12-07 ([relatório](qa/ciclo-1.md), [roteiro](qa/roteiro-ancoras.md)). A coluna "depois" entra quando o QA rejogar as tarefas com as mudanças do ciclo no ar.

| Tarefa                                | Antes: concluiu | Antes: toques | Antes: segundos | Depois: concluiu | Depois: toques | Depois: segundos |
| ------------------------------------- | --------------- | ------------- | --------------- | ---------------- | -------------- | ---------------- |
| T1 Prova de 10 questões com cabeçalho | sim             | 25            | 37              |                  |                |                  |
| T2 Simulado do ENEM de uma área       | sim             | 23            | 27              |                  |                |                  |
| T3 Lista com gabarito no final        | sim             | 12            | 19              |                  |                |                  |
| T4 Reabrir lista e trocar 2 questões  | sim             | 20            | 42              |                  |                |                  |
| T5 Mandar a lista para um colega      | parcial         | 8             | 13              |                  |                |                  |
| T6 Achar por figura e por ano         | parcial         | 9             | 17              |                  |                |                  |

As três piores fricções da linha de base:

1. Servidor fora do ar (502) por alguns segundos a cada atualização: 2 toques e cerca de 30 s a mais na T2; na T4, recarregar mostrou a tela de erro do navegador.
2. T5 não fecha dentro do app: não há compartilhar nem link, só baixar arquivo.
3. T6 não tem filtro nem marca de questão com figura.
