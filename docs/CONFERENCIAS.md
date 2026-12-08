# Registro das conferências de conteúdo

Registro único do que foi conferido contra a prova oficial, do que foi corrigido só por regra e do que não foi conferido. Fechado em 2026-12-07, quando a varredura por amostragem foi encerrada por decisão do hub. O detalhe de cada conferência (sha256 das fontes, semente e os 60 números sorteados) está no PR indicado.

## A régua

- **Gabarito:** 100% dos itens do lote contra o PDF do gabarito definitivo, em duas leituras independentes, sem usar o importador.
- **Amostra:** 60 itens sorteados por semente registrada (`lista-livre|<lote>|amostra-60|2026-12-07`; os códigos ordenados por sha256 da semente com o código, os 60 primeiros), lidos contra a página do caderno.
- **Mais de 1 erro na amostra:** o lote é relido inteiro, com os recortes.
- **Não conta como erro:** itálico, negrito, sobrescrito e subscrito legíveis sem a formatação, e a quebra de parágrafo entre situação hipotética e comando.
- **Na publicação:** os lotes são reimportados e o acervo novo é comparado com o anterior item a item, campo a campo. Em todas as publicações deste registro só mudou o que o PR declarava e **nenhum gabarito mudou**.

## Lotes de certo/errado conferidos por amostra

Feitos pelo extrator-lista-2. Em todos, o gabarito teve 0 divergência.

| Lote                               | Itens | Anulados | Erros na amostra   | Releu o lote?            | O que mudou                                                                                              | PR                                                                                                                     |
| ---------------------------------- | ----- | -------- | ------------------ | ------------------------ | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| PRF 2018 Policial                  | 120   | 12       | 10 itens, 3 causas | sim                      | 17 itens: número de linha vazado, fórmulas e um comando; 4 recortes novos. O lote passou a ser publicado | [#174](https://github.com/gus-aguiar/lista-livre/pull/174)                                                             |
| PF 2021 Agente                     | 120   | 5        | 2 itens, 1 causa   | sim                      | itens 97 a 101 viram recorte (tabela); 52 a 57, premissas uma por parágrafo                              | [#175](https://github.com/gus-aguiar/lista-livre/pull/175), [#176](https://github.com/gus-aguiar/lista-livre/pull/176) |
| PF 2021 Escrivão                   | 120   | 5        | 0                  | não                      | 52 a 57, premissas uma por parágrafo                                                                     | [#176](https://github.com/gus-aguiar/lista-livre/pull/176)                                                             |
| PF 2021 Papiloscopista             | 120   | 4        | 4 itens, 2 causas  | sim                      | título em um parágrafo (103, 104); 116 a 118 e 120 viram recorte; 52 a 57                                | [#176](https://github.com/gus-aguiar/lista-livre/pull/176)                                                             |
| PF 2021 Delegado                   | 120   | 4        | 0                  | não                      | nada                                                                                                     | [#176](https://github.com/gus-aguiar/lista-livre/pull/176)                                                             |
| PRF 2021 Policial (itens 9 a 120)  | 112   | 9        | 0                  | não                      | nada (sem PR)                                                                                            | sem PR                                                                                                                 |
| CBM-AL 2021 Soldado                | 120   | 3        | 3 itens, 1 causa   | sim                      | título do texto em inglês (31 a 40); lista de procedimentos (58 a 61)                                    | [#178](https://github.com/gus-aguiar/lista-livre/pull/178)                                                             |
| CBM-AL 2021 Aspirante a Oficial    | 120   | 3        | 0                  | não                      | nada                                                                                                     | [#178](https://github.com/gus-aguiar/lista-livre/pull/178)                                                             |
| PM-AL 2021 Soldado                 | 120   | 4        | 3 itens, 1 causa   | sim                      | poema em versos (20 a 24); 10 itens que estavam fora entram como recorte                                 | [#179](https://github.com/gus-aguiar/lista-livre/pull/179)                                                             |
| PC-AL 2021 Agente                  | 120   | 4        | 2 itens, 1 causa   | sim                      | crédito (1 a 6) e comandos em parágrafo próprio                                                          | [#181](https://github.com/gus-aguiar/lista-livre/pull/181)                                                             |
| Depen 2020 Agente                  | 120   | 5        | 1 item             | não                      | recortes dos itens 25 e 26                                                                               | [#182](https://github.com/gus-aguiar/lista-livre/pull/182)                                                             |
| TCU 2025 AUFC-TI Básicos           | 100   | 3        | 2 itens, 1 causa   | sim                      | aspas simples trocadas e comandos, 12 itens                                                              | [#183](https://github.com/gus-aguiar/lista-livre/pull/183)                                                             |
| TCU 2025 AUFC-TI Específicos       | 100   | 12       | 0                  | não                      | item 126, fora da amostra, vira recorte (saída de programa)                                              | [#183](https://github.com/gus-aguiar/lista-livre/pull/183)                                                             |
| TCE-RS 2025 ACE Ciências Contábeis | 100   | 5        | 3 itens, 2 causas  | sim                      | 16 itens, só contexto (comandos e marcadores)                                                            | [#184](https://github.com/gus-aguiar/lista-livre/pull/184)                                                             |
| TCE-RS 2025 CG-ACE                 | 80    | 3        | 4 itens, 2 causas  | as 5 páginas foram lidas | 21 a 23 viram recorte; 27, 28, 43 a 45, 74 e 75, só contexto                                             | [#184](https://github.com/gus-aguiar/lista-livre/pull/184)                                                             |

**O que a amostra mostrou:** dos 15 lotes, 9 tiveram mais de 1 erro e foram lidos por inteiro. Os erros foram sempre de forma (parágrafo, tabela, fórmula, recorte, caractere trocado). Num lote com amostra limpa (TCU Específicos) apareceu um erro fora dela: amostra limpa não garante lote sem erro.

## Itens novos lidos por inteiro

- **PRF 2021, itens 1 a 8** ([#185](https://github.com/gus-aguiar/lista-livre/pull/185)): dois lotes novos, inglês e espanhol, 8 itens cada. Gabarito 8 de 8 em cada um; item 1 anulado nos dois. Os 16 itens, os textos, os créditos e os comandos foram lidos contra a imagem da página: 0 erro.

## Correções por regra, sem amostra

| Trabalho                                          | Alcance                                                                                                                                       | O que foi visto no caderno                                                                       | PR                                                         |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| Varredura dos lotes de múltipla escolha           | 55 lotes, 2.362 questões; 34 itens detectados, 31 corrigidos, 3 conferem com o caderno                                                        | os itens detectados                                                                              | [#177](https://github.com/gus-aguiar/lista-livre/pull/177) |
| Varredura de fórmulas, fontes do caderno oficial  | 16 graves detectados, 15 corrigidos; Petrobras 2023 CB itens 35 a 40 recuperados como recorte                                                 | os itens corrigidos                                                                              | [#180](https://github.com/gus-aguiar/lista-livre/pull/180) |
| Aspas simples nos cadernos de 2025 (certo/errado) | TCU 2025 Básicos e Telebras 2025 Básicos (10 itens da Telebras)                                                                               | um caso de cada lote                                                                             | [#183](https://github.com/gus-aguiar/lista-livre/pull/183) |
| Caracteres trocados nos lotes de múltipla escolha | 19 itens em 10 lotes                                                                                                                          | aspas (3 itens) e conectivos lógicos (1 item); hífen, ligadura e acento só pelo diff de palavras | [#186](https://github.com/gus-aguiar/lista-livre/pull/186) |
| Fórmulas das bases de terceiros                   | 34 graves: ENEM 15 corrigidos pelo caderno e 1 por regra; Unicamp 2, UPE 2 e POSCOMP 1 por regra; 8 leves da OAB XXIV por regra; 9 escondidos | só os 15 do ENEM                                                                                 | [#187](https://github.com/gus-aguiar/lista-livre/pull/187) |

## Fora do acervo servido até alguém conferir o caderno

Nove questões de bases de terceiros com fórmula achatada, escondidas em `scripts/correcoes/formulas.json` ([#187](https://github.com/gus-aguiar/lista-livre/pull/187)):

- Unicamp: 2021-37-day1, 2023-31, 2023-32, 2023-33, 2023-68, 2025-56.
- Fuvest: 2018-3, 2018-9, 2024-58.

## O que não foi conferido

- **Lotes de certo/errado sem amostra:** os 156 configs de `scripts/concursos/cebraspe/` listados no fim deste arquivo. Inclui TCE-RS 2025 CG-OCE e OCE (só o gabarito foi conferido, 50 de 50 cada) e Telebras 2025 Básicos (só recebeu a troca de aspas).
- **Lotes de múltipla escolha** (`scripts/concursos/*.json` e os demais que usam o `import-encceja`): nenhum foi conferido por amostra; só passaram pelas varreduras por regra.
- **Caracteres trocados nos lotes de certo/errado:** a regra de `scripts/varredura-caracteres.mjs` acusa conectivos lógicos, travessões e acento combinante em CBM-AL 2021, Dataprev 2023, MCom 2022, Serpro 2021, Sesau-AL 2021, PC-DF 2019, TCE-RN 2025, TCE-RS 2025 CG-ACE, TJ-ES 2023 e Telebras 2025. A tabela de troca só existe no `import-encceja`; no `import-cebraspe` não foi feita.
- **Bases de terceiros:** o que foi corrigido por regra não foi visto no caderno. Ficaram sem tratar: Unicamp 2018-2 e 2021-35-day1 (glifo solto, legíveis), UEL 2027-cg-en-34 (`4,0 x 10−6 mol kg−1`, pediria recorte) e os sinais leves (km2, cm3). O ENEM 2020-96 ainda tem `g mol–1` e `C12H22O11` achatados no texto-base.
- **Sinais que a varredura automática ainda acusa e conferem com o caderno:** PC-PB 2021 Agente CG item 19 e SEFAZ-RJ 2025 Auditor P1 itens 10 e 47.

## Estado do acervo no fechamento

Produção em 2026-12-07, depois dos PRs #184 a #187: 21.801 questões servidas (eram 21.794: entram 16 do PRF 2021 e saem as 9 escondidas). Na comparação dessa publicação mudaram 83 itens existentes, todos declarados nos quatro PRs, mais o texto da Unicamp 2025-56, que recebeu a troca de símbolo e está escondida.

## Lotes de certo/errado sem conferência por amostra

- `cebraspe-banrisul-2022-area-1-seguranca`
- `cebraspe-banrisul-2022-area-3-desenvolvimento`
- `cebraspe-banrisul-2022-area-4-gestao-de-ti`
- `cebraspe-banrisul-2022-area-6-infraestrutura`
- `cebraspe-banrisul-2022-basicos`
- `cebraspe-dataprev-2023-cg1`
- `cebraspe-dataprev-2023-cg2`
- `cebraspe-dataprev-2023-ti-analise-negocios`
- `cebraspe-dataprev-2023-ti-desenvolvimento`
- `cebraspe-dataprev-2023-ti-sustentacao`
- `cebraspe-depen-2020-basicos-superior`
- `cebraspe-depen-2020-complementares-superior`
- `cebraspe-fub-2022-administrador`
- `cebraspe-fub-2022-assistente-em-administracao`
- `cebraspe-fub-2022-basicos-cargo-16`
- `cebraspe-fub-2022-basicos-cargos-15-e-17`
- `cebraspe-fub-2022-basicos-superior`
- `cebraspe-fub-2022-contador`
- `cebraspe-fub-2022-tecnico-de-ti`
- `cebraspe-fub-2022-tecnico-em-assuntos-educacionais`
- `cebraspe-ibama-2021-analista-ambiental-tema1`
- `cebraspe-ibama-2021-cb1`
- `cebraspe-ibama-2021-cb2`
- `cebraspe-ibama-2021-tecnico-ambiental`
- `cebraspe-icmbio-2021-analista-ambiental`
- `cebraspe-icmbio-2021-basicos-analista-ambiental`
- `cebraspe-icmbio-2021-basicos-tecnico-ambiental`
- `cebraspe-icmbio-2021-tecnico-ambiental`
- `cebraspe-icmbio-2024-analista-administrativo`
- `cebraspe-icmbio-2024-analista-ambiental`
- `cebraspe-icmbio-2024-basicos-analista-administrativo`
- `cebraspe-icmbio-2024-basicos-analista-ambiental`
- `cebraspe-mcom-2022-atividade-1`
- `cebraspe-mcom-2022-atividade-1-gerais`
- `cebraspe-mcom-2022-atividade-2`
- `cebraspe-mcom-2022-atividade-3`
- `cebraspe-mcom-2022-atividades-2-e-3-gerais`
- `cebraspe-mec-2023-basicos`
- `cebraspe-mec-2023-tecnico-em-assuntos-educacionais`
- `cebraspe-mp-ce-2025-analista-administracao`
- `cebraspe-mp-ce-2025-analista-direito`
- `cebraspe-mp-ce-2025-cg-analista`
- `cebraspe-mp-ce-2025-cg-tecnico`
- `cebraspe-mp-ce-2025-tecnico-ministerial`
- `cebraspe-pc-df-2019-escrivao`
- `cebraspe-pc-df-2019-escrivao-basicos`
- `cebraspe-pc-df-2020-agente`
- `cebraspe-pc-df-2020-agente-basicos`
- `cebraspe-petrobras-2021-ns-administracao`
- `cebraspe-petrobras-2021-ns-basicos`
- `cebraspe-petrobras-2021-ns-ciencia-de-dados`
- `cebraspe-petrobras-2021-ns-comercio-e-suprimento`
- `cebraspe-petrobras-2021-ns-economia`
- `cebraspe-petrobras-2021-ns-engenharia-de-software`
- `cebraspe-petrobras-2021-ns-infraestrutura`
- `cebraspe-petrobras-2021-ns-processos-de-negocio`
- `cebraspe-petrobras-2023-cb`
- `cebraspe-petrobras-2023-nm-cb`
- `cebraspe-petrobras-2023-nm-operacao`
- `cebraspe-petrobras-2023-operacao`
- `cebraspe-pf-2018-agente`
- `cebraspe-pf-2018-delegado`
- `cebraspe-pf-2018-escrivao`
- `cebraspe-pf-2018-papiloscopista`
- `cebraspe-seduc-recife-2023-artes`
- `cebraspe-seduc-recife-2023-basicos`
- `cebraspe-seduc-recife-2023-ciencias`
- `cebraspe-seduc-recife-2023-educacao-fisica`
- `cebraspe-seduc-recife-2023-geografia`
- `cebraspe-seduc-recife-2023-historia`
- `cebraspe-seduc-recife-2023-lingua-inglesa`
- `cebraspe-seduc-recife-2023-lingua-portuguesa`
- `cebraspe-seduc-recife-2023-matematica`
- `cebraspe-seduc-recife-2023-professor-i`
- `cebraspe-see-pe-2022-analista-direito`
- `cebraspe-see-pe-2022-analista-geral`
- `cebraspe-see-pe-2022-analista-pedagogia`
- `cebraspe-see-pe-2022-assistente`
- `cebraspe-see-pe-2022-basicos-assistente`
- `cebraspe-see-pe-2022-basicos-direito`
- `cebraspe-see-pe-2022-basicos-superior`
- `cebraspe-see-pe-2022-cg`
- `cebraspe-see-pe-2022-lingua-portuguesa`
- `cebraspe-seris-al-2021-complementares`
- `cebraspe-seris-al-2021-especificos`
- `cebraspe-seris-al-2021-gerais`
- `cebraspe-serpro-2021-analista-ciencia-de-dados`
- `cebraspe-serpro-2021-analista-desenvolvimento-de-sistemas`
- `cebraspe-serpro-2021-basicos`
- `cebraspe-serpro-2023-analista-tecnologia`
- `cebraspe-serpro-2023-basicos`
- `cebraspe-sesau-al-2021-assistente-social`
- `cebraspe-sesau-al-2021-enfermeiro`
- `cebraspe-sesau-al-2021-enfermeiro-urgencia-emergencia`
- `cebraspe-sesau-al-2021-farmaceutico`
- `cebraspe-sesau-al-2021-fisioterapeuta`
- `cebraspe-sesau-al-2021-gerais-medio`
- `cebraspe-sesau-al-2021-gerais-superior`
- `cebraspe-sesau-al-2021-nutricionista`
- `cebraspe-sesau-al-2021-psicologo`
- `cebraspe-sesau-al-2021-tecnico-de-enfermagem`
- `cebraspe-sesau-al-2021-tecnico-de-enfermagem-aph`
- `cebraspe-sesau-al-2021-tecnico-de-laboratorio`
- `cebraspe-sesau-al-2021-tecnico-de-radiologia`
- `cebraspe-tce-rn-2025-ace-administracao`
- `cebraspe-tce-rn-2025-ace-contabilidade`
- `cebraspe-tce-rn-2025-ace-direito`
- `cebraspe-tce-rn-2025-cg-ace`
- `cebraspe-tce-rn-2025-cg-ace-direito`
- `cebraspe-tce-rn-2025-cg-analista-1-3`
- `cebraspe-tce-rn-2025-cg-analista-4-5`
- `cebraspe-tce-rn-2025-cg-medico`
- `cebraspe-tce-rn-2025-cg-tecnico`
- `cebraspe-tce-rn-2025-tecnico-administrativo`
- `cebraspe-tce-rs-2025-cg-oce`
- `cebraspe-tce-rs-2025-oce`
- `cebraspe-tcu-2025-tefc-basicos`
- `cebraspe-tcu-2025-tefc-especificos`
- `cebraspe-telebras-2025-administrativo`
- `cebraspe-telebras-2025-advogado`
- `cebraspe-telebras-2025-analista-ti`
- `cebraspe-telebras-2025-auditoria`
- `cebraspe-telebras-2025-basicos`
- `cebraspe-telebras-2025-contador`
- `cebraspe-telebras-2025-financas`
- `cebraspe-tj-es-2023-administracao`
- `cebraspe-tj-es-2023-apoio-direito`
- `cebraspe-tj-es-2023-area-administrativa`
- `cebraspe-tj-es-2023-basicos`
- `cebraspe-tj-es-2023-contabilidade`
- `cebraspe-tj-es-2023-judiciaria-direito`
- `cebraspe-tj-es-2023-oficial-de-justica`
- `cebraspe-tj-pa-2025-analista-area-administrativa`
- `cebraspe-tj-pa-2025-analista-direito`
- `cebraspe-tj-pa-2025-cg1`
- `cebraspe-tj-pa-2025-cg2`
- `cebraspe-tj-pa-2025-cg3`
- `cebraspe-tj-pa-2025-cg4`
- `cebraspe-tj-pa-2025-oficial-de-justica`
- `cebraspe-trf6-2025-agente-policia-judicial`
- `cebraspe-trf6-2025-analista-administrativa`
- `cebraspe-trf6-2025-analista-judiciaria`
- `cebraspe-trf6-2025-cg1`
- `cebraspe-trf6-2025-cg2`
- `cebraspe-trf6-2025-cg3`
- `cebraspe-trf6-2025-cg4`
- `cebraspe-trf6-2025-cg5`
- `cebraspe-trf6-2025-cg6`
- `cebraspe-trf6-2025-tecnico-administrativa`
- `cebraspe-trt10-2024-tecnico-adm`
- `cebraspe-trt10-2024-tecnico-cb`
- `cpnuje-2024-analista-cb`
- `cpnuje-2024-tecnico-cb`
- `inss-2022-tecnico-cb`
- `inss-2022-tecnico-ce`
- `stj-2024-cb`
