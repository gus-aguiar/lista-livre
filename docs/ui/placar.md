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
