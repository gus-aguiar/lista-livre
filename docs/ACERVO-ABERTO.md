# Acervo de fonte aberta: o tamanho do produto vendável

Levantado em 2026-12-09, só com o que já está no acervo (`data/bank.json`, o mesmo que está no ar). Conferido contra produção: `GET /api/sources` devolve 3.723 abertas e 22.997 restritas, total 26.720. Tudo aqui é **fato** contado no acervo; o que é opinião está marcado.

"Aberta" = fonte registrada como aberta em `server/fontes-direitos.mjs` e questão sem `rights.restricted`. Hoje são só as provas do INEP, sob CC BY-ND 3.0.

## Resumo

- **3.723 de 26.720 questões são de fonte aberta: 14%.**
- Para **escola** (ensino fundamental e médio) servem **3.057**: ENEM e ENCCEJA. As outras 666 são de ensino superior (ENADE e Revalida).
- O ENEM aberto vai de **2009 a 2023**. Faltam 2024 e 2025.
- As quatro áreas estão equilibradas: de 756 a 782 questões cada.
- As figuras dessas questões já estão no nosso servidor (1.084 questões com figura local; 1 aponta para fora).

## Por fonte

| Fonte     | Questões  | Nível                      | Anos        |
| --------- | --------- | -------------------------- | ----------- |
| ENEM      | 2.722     | Médio                      | 2009 a 2023 |
| ENCCEJA   | 335       | Fundamental 172, Médio 163 | 2022        |
| ENADE     | 437       | Superior                   | 2025        |
| Revalida  | 229       | Superior (Medicina)        | 2024, 2025  |
| **Total** | **3.723** |                            |             |

## Por área (o que serve à escola: ENEM + ENCCEJA)

| Área                 | ENEM  | ENCCEJA | Total |
| -------------------- | ----- | ------- | ----- |
| Linguagens           | 706   | 76      | 782   |
| Matemática           | 670   | 91      | 761   |
| Ciências Humanas     | 674   | 84      | 758   |
| Ciências da Natureza | 672   | 84      | 756   |
| **Total**            | 2.722 | 335     | 3.057 |

O acervo guarda a **área** do ENEM, não a disciplina escolar. Física, Química, Biologia, História e Geografia só existem como hashtag por palavra-chave, sugerida e não revisada. Contagem dessas hashtags no ENEM, como ordem de grandeza: interpretação de texto 975, arte e cultura 484, história 478, funções 241, química 224, geografia 187, física 177, literatura 146, geometria 94, filosofia 82, espanhol 61, inglês 33. Uma questão pode ter várias hashtags, e muitas não têm nenhuma de disciplina.

## ENEM por ano e área

| Ano  | Humanas | Natureza | Linguagens | Matemática | Total |
| ---- | ------- | -------- | ---------- | ---------- | ----- |
| 2009 | 45      | 45       | 44         | 45         | 179   |
| 2010 | 45      | 45       | 45         | 45         | 180   |
| 2011 | 45      | 45       | 45         | 45         | 180   |
| 2012 | 45      | 45       | 45         | 45         | 180   |
| 2013 | 45      | 45       | 45         | 45         | 180   |
| 2014 | 45      | 45       | 45         | 45         | 180   |
| 2015 | 45      | 45       | 45         | 44         | 179   |
| 2016 | 45      | 45       | 45         | 45         | 180   |
| 2017 | 45      | 45       | 50         | 45         | 185   |
| 2018 | 44      | 45       | 50         | 45         | 184   |
| 2019 | 45      | 42       | 49         | 45         | 181   |
| 2020 | 45      | 45       | 49         | 42         | 181   |
| 2021 | 45      | 45       | 50         | 45         | 185   |
| 2022 | 45      | 45       | 50         | 45         | 185   |
| 2023 | 45      | 45       | 49         | 44         | 183   |

Linguagens passa de 45 a partir de 2017 porque entram as cinco questões de inglês e as cinco de espanhol.

## Ensino superior

- ENADE 2025: 437 questões em 18 cursos, de 9 a 30 por curso (Administração, Ciências Contábeis e Psicologia com 30; Direito 29; Design Gráfico 9), mais 23 de formação geral.
- Revalida: 229 questões de Medicina (153 de 2024, 76 de 2025).

## Leitura (opinião do orquestrador)

- **Dá para vender simulado de ENEM.** Quinze edições completas, 45 questões por área e por ano, é exatamente o formato de um simulado. É o produto mais claro que o acervo aberto sustenta.
- **Não dá para vender "banco de questões por disciplina" ainda.** Sem a disciplina escolar revisada, o professor de Física não acha "as de Física" com confiança. Classificar as 2.722 do ENEM por disciplina é o trabalho que mais aumenta o valor do acervo aberto, e não depende de ninguém de fora.
- **Faltam os dois ENEM mais recentes.** Escola pede a prova do ano passado. A fonte atual (ENEM API) para em 2023; 2024 e 2025 teriam de vir do PDF oficial do INEP, como o ENCCEJA veio.
- **3.057 é pouco perto dos concorrentes** (Super Professor declara 240 mil, Estuda.com cerca de 200 mil, segundo `empresa/docs/CONCORRENCIA.md`). A venda não pode ser por tamanho.
- **Fora da conta:** vestibulares e concursos (22.997), que continuam só no uso gratuito.

## Como refazer

`GET /api/sources` dá o total por fonte e classe. `GET /api/stats?classe=aberta&source=enem-dev` dá anos e áreas. As tabelas acima saíram de uma contagem direta no `data/bank.json`, com o mesmo filtro que o servidor aplica na carga (sem `rights.restricted`, sem `incomplete`).
