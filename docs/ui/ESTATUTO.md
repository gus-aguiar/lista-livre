# Estatuto do ciclo de usabilidade

Diretriz permanente do Gustavo (2026-12-07): o lista-livre tem um designer e um QA "chatos" que ficam melhorando a interface, "não com coisas inúteis, mas com coisas que deixam fácil para qualquer professor".

## Persona

Professor(a) de escola pública, com pouco tempo, celular médio e pouca intimidade com tecnologia. Toda decisão é julgada por essa pessoa, no celular (390x844), não por quem conhece o app.

## Tarefas-âncora

O QA joga sempre as mesmas seis tarefas, do mesmo jeito, e mede.

| #   | Tarefa                                                                                          |
| --- | ----------------------------------------------------------------------------------------------- |
| T1  | Montar uma prova de 10 questões de um assunto para uma série e imprimir com cabeçalho da escola |
| T2  | Fazer um simulado do ENEM de uma área                                                           |
| T3  | Fazer uma lista de exercícios com gabarito no final                                             |
| T4  | Reabrir uma lista de ontem e trocar 2 questões                                                  |
| T5  | Mandar a lista para um colega                                                                   |
| T6  | Achar questões "com figura" ou "de um ano específico"                                           |

O roteiro exato de cada tarefa fica em `docs/ui/qa/roteiro-ancoras.md`, para que os ciclos sejam comparáveis.

## Métrica

Por tarefa: concluiu (sim, não ou parcial)? Em quantos toques e quantos segundos? Onde hesitou ou errou?

Os segundos são de relógio de automação, não de uma pessoa; servem para comparar um ciclo com o outro, não como tempo real de uso.

## Regra de corte

Só entra mudança que tira passos, dúvida ou erro de uma tarefa-âncora, ou que destrava uma tarefa que falha. Ficam de fora enfeite, animação, redesign por gosto e funcionalidade sem tarefa.

## Ciclo

1. **QA** (`diretor-chato`) joga as seis tarefas em 390x844 e entrega as fricções ranqueadas, com print, em `docs/ui/qa/ciclo-N.md`.
2. **Designer** (`ui-lista`) propõe a menor mudança que resolve as três piores, com esboço, em `docs/ui/qa/proposta-ciclo-N.md`.
3. **Orquestrador** implementa em PRs pequenos, com CI verde (inclui o teste de navegador), deploy e smoke no celular.
4. **QA** rejoga as seis tarefas, uma vez, no fim do ciclo, e o antes/depois entra em `docs/ui/placar.md`. O "depois" de um ciclo é o "antes" do próximo: não há rodada de linha de base separada.

O ciclo roda sem parar. No canal `#lista-livre` vai só o placar de cada ciclo, numa tabela curta.

## Estado

**Reaberto em 2026-12-08 (ciclo 6)**, por decisão do hub, só para as fricções que sobraram no placar do ciclo 5; a proposta está em `docs/ui/qa/proposta-ciclo-6.md`. Tinha sido pausado em 2026-12-07, depois do ciclo 5, porque o placar parou de render (T2 a T6 iguais há três ciclos; o que sobra na T1 é digitação do cabeçalho). O acumulado está em `docs/ui/placar.md`.

## Limites

- Tudo é medido em Chromium emulado. O que depende de aparelho real (teclado, seletor nativo, diálogo de impressão, Safari do iPhone) entra no relatório como não verificado.
- O ciclo não muda o conteúdo das questões nem a procedência: isso é dos extratores e segue o `STRATEGY.md`.
