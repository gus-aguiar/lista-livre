# Roadmap do acervo: vestibulares e concursos

Meta: o lista-livre ter quase todos os vestibulares e concursos do Brasil. O Gustavo decidiu (2026-12-01) importar provas sem licença aberta, com as mitigações de `docs/FONTES-RESTRITAS.md`: atribuição em cada questão, página `/direitos` e flag por fonte (`ENABLED_RESTRICTED_SOURCES`).

Levantamento de 2026-12-01 pelos extratores, com URLs conferidas por `curl` (HEAD ou GET parcial). Os números de inscritos vêm em geral de notícias, não de editais.

## Regras do pipeline

1. **Só PDF oficial**, baixado com `node scripts/fetch-oficial.mjs`. O script respeita o robots.txt e o Crawl-delay, faz no máximo 1 requisição a cada 5 s por site, usa o User-Agent `lista-livre-acervo/0.1` e guarda cache em `data/cache/`. Não passa de página de login nem de captcha.
2. **Fonte com robots `Disallow`, 403 ao nosso User-Agent, login ou captcha fica FORA.** Não usamos espelho de cursinho.
3. **Um lote é uma prova de um ano** (um caderno). Cada lote tem uma config revisada em `scripts/vestibulares/` ou `scripts/concursos/` e vira um PR.
4. **Conferência:**
   - o texto é literal e passa na checagem de fidelidade de tokens do importador;
   - o gabarito é o definitivo, pós-recurso;
   - anulada fica com `answer.annulled`;
   - o crédito de terceiros é preservado;
   - figura sem recorte fica fora (`requer-figura`).
5. **Taxonomia:** `exam.{kind, banca, orgao, cargo, nivel, edicao}`, mais `discipline` por faixa e as hashtags de assunto de `scripts/tags.mjs`.

## Formatos e o que falta no app

| Formato                  | Quem usa                                                 | Suporte                                |
| ------------------------ | -------------------------------------------------------- | -------------------------------------- |
| Múltipla escolha A-E/A-D | Cesgranrio, FGV, UPE, Fuvest, UFRGS, Udesc, UFJF, UEG... | Pronto                                 |
| Certo/errado             | Cebraspe (INSS, PF, PRF, TSE, STJ, UnB/PAS...)           | Pronto (`scripts/import-cebraspe.mjs`) |
| Somatória (01..64)       | UEM, UFSC, UEPG                                          | **Falta**: tipo somatória              |

## Fila priorizada

Ordem: inscritos × (formato pronto) × (fonte limpa).

### Onda 1: múltipla escolha, fonte aberta

| #   | Fonte (`source`)   | Prova                                                             | Inscritos     | Caderno / gabarito                                                                                                                                                                                                              | Estado                                                                                                                                                                                                          |
| --- | ------------------ | ----------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `upe-ssa`          | UPE SSA 1/2/3, 2013–2026                                          | 70 mil (2026) | `processodeingresso.upe.pe.gov.br/processo{AAAA}/`; gabarito definitivo na página do ano                                                                                                                                        | lote 1                                                                                                                                                                                                          |
| 2   | `cesgranrio-bb`    | Banco do Brasil 2021 e 2022/23                                    | ~1,5 mi       | `inscricao.cesgranrio.com.br/storage.ashx?file=pdf/bb0121/...`; definitivo + resposta aos recursos                                                                                                                              | lote 2                                                                                                                                                                                                          |
| 3   | `cesgranrio-caixa` | Caixa 2021 (TB) e 2025                                            | —             | `storage.ashx?file=pdf/caixa0121/...`; `concursos.cesgranrio.org.br/media/.../eventos/19/`                                                                                                                                      | fila                                                                                                                                                                                                            |
| 4   | `cesgranrio-cnu`   | CNU 2024, 8 blocos                                                | 2,1 mi        | `gov.br/gestao/pt-br/concursonacional/caderno-de-provas/` (HEAD 403, GET 200)                                                                                                                                                   | fila                                                                                                                                                                                                            |
| 5   | `fgv-concursos`    | Receita 2022/23, TJDFT, Senado, SEFAZ-MG                          | 154 mil (RFB) | `conhecimento.fgv.br/sites/default/files/concursos/`; raspar a página do concurso (tipo 1)                                                                                                                                      | fila                                                                                                                                                                                                            |
| 6   | `cesgranrio-bndes` | BNDES 2024 (26 provas)                                            | —             | `concursos.cesgranrio.org.br/.../eventos/14/` ("GABARITO FINAL")                                                                                                                                                                | fila                                                                                                                                                                                                            |
| 7   | `fuvest`           | Fuvest 1ª fase, 1977–2026                                         | 106 mil       | `fuvest.br/acervo-vestibular-{ano}`; conferir os 683 itens do BLUEX contra o PDF oficial                                                                                                                                        | fila                                                                                                                                                                                                            |
| 8   | `ufrgs`            | UFRGS 2013–2016, 2020, 2022–2027                                  | —             | `ufrgs.br/coperse/...`; o gabarito já é importado                                                                                                                                                                               | fila                                                                                                                                                                                                            |
| 9   | `udesc`            | Udesc 2015.1–2026.2                                               | —             | `udesc.br/vestibular/provasanteriores` (raspar a página)                                                                                                                                                                        | 2026/1 feito; **2026/2 fora**: os dois cadernos (id_cpmenu/22463) foram gerados por "Microsoft Print To PDF" com o texto em contornos (0 fontes, sem camada de texto), sem como conferir a literalidade sem OCR |
| 10  | `ufjf-pism`        | UFJF PISM 2010–2027                                               | 29 mil        | `www2.ufjf.br/copese/.../vestibular-pism-edicoes-anteriores/`                                                                                                                                                                   | fila                                                                                                                                                                                                            |
| 11  | `ueg`              | UEG 2024–2027                                                     | —             | `nucleodeselecao.ueg.br/pdfs/processos/{cod}/`; gabarito "Oficial Definitivo"                                                                                                                                                   | fila                                                                                                                                                                                                            |
| 12  | `ufla-pas`         | UFLA PAS 2016–2021                                                | —             | `pas.ufla.br/images/{AAAA}-P{e}D{d}-PROVA.pdf`; `gabaritos_apos_recurso`                                                                                                                                                        | fila                                                                                                                                                                                                            |
| 13  | `uneb`             | Uneb 2026                                                         | —             | cadernos em `vestibular2026.uneb.br/wp-content/uploads/2026/02/*-MATRIZ.pdf`; o gabarito definitivo (post de 23/01/2026) só existe em `uneb.selecao.net.br/painel/...`, que é `Disallow: /painel/*` no robots.txt e exige login | **fora**                                                                                                                                                                                                        |
| 14  | `ufrr`             | UFRR 2027                                                         | —             | `editais.ufrr.br/editais/arquivo/{id}/...`; definitivo sai como edital                                                                                                                                                          | fila                                                                                                                                                                                                            |
| 15  | `consulplan`       | SESPA 2023, CFC, TJAC                                             | —             | só o gabarito pós-recurso; caderno NÃO VERIFICADO                                                                                                                                                                               | investigar                                                                                                                                                                                                      |
| 19  | `uel`              | UEL 2027, 1º dia (Conhecimentos Gerais), opções Inglês e Espanhol | —             | `cops.uel.br/v2/ProvasGabaritos/DivulgacaoProvasGabaritos1DiaVestibularDefinitivo/Selecao/400/...`; links `download.php?Acesso=` da página; gabarito "Oficial Definitivo"                                                       | lote                                                                                                                                                                                                            |

### Onda 2: certo/errado (depende do tipo C/E no app)

Fonte: a API pública `apis.cebraspe.org.br/cebraspe/eventos/<SIGLA>` lista cada caderno e cada `GAB_DEFINITIVO`. Os PDFs ficam em `cdn.cebraspe.org.br/concursos/<SIGLA>/arquivos/`. Não há robots nem login, e o catálogo `eventos/tipo/concursos/` tem 500 eventos desde 2014.

| #   | Prova (sigla)                                                                                                                                                                                                                | Inscritos |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 16  | INSS Técnico 2022 (`INSS_22`)                                                                                                                                                                                                | 1,02 mi   |
| 17  | CPNU Justiça Eleitoral 2024 (`CPNUJE_24`, 26 cadernos)                                                                                                                                                                       | 637 mil   |
| 18  | PF 2021 (`PF_21`)                                                                                                                                                                                                            | 321 mil   |
| 19  | PRF 2021 (`PRF_21`)                                                                                                                                                                                                          | 303 mil   |
| 20  | PF administrativo 2025 (`PF_25_ADM`)                                                                                                                                                                                         | 294 mil   |
| 21  | PF 2025 (`PF_25`)                                                                                                                                                                                                            | 219 mil   |
| 22  | STJ 2024, TRT-10 2024 (cargo 14 feito), TCU 2025                                                                                                                                                                             | —         |
| 23  | Petrobras 2023 (`PETROBRAS_23_NTJ`: CB e Ênfase 8; `PETROBRAS_23_NM`: CB e Ênfase 7 feitos), Petrobras 2021, Dataprev 2023 (CG1, CG2, TI: Desenvolvimento, Negócios e Sustentação), IBAMA 2021 (CB1 e CB2, Técnico e Tema 1) | —         |
| 24  | Professores: SEE-PE 2022 (CG e Língua Portuguesa feitos), SEDUC-PI 2025 (CG e Português feitos), Recife 2023                                                                                                                 | —         |
| 25  | Polícias: PC-PB 2021 (Agente de Investigação feito), PM-AL 2021 (Soldado feito), PC-AL 2021 (Agente feito)                                                                                                                   | —         |
| 26  | UnB vestibular e PAS (`VESTUNB_25/26`, `pas`)                                                                                                                                                                                | —         |
| 27  | Restante do catálogo Cebraspe, do mais recente para o mais antigo                                                                                                                                                            | —         |

### Onda 3: somatória (depende do tipo somatória)

UEM (`vestibular.uem.br/provas/{ve,pas,in}{AA}/P1.pdf` e `gabdef.pdf`, de 2016 a 2025), UFSC (repositório DSpace) e UEPG.

## Fora (não raspamos)

| Fonte                                                            | Motivo                                                               |
| ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| Unicamp (Comvest), UERJ                                          | robots.txt `Disallow: /` (Unicamp já entrou via dataset BLUEX)       |
| Vunesp (Unesp, TJ-SP, SEDUC-SP, PM/PC-SP, Einstein, Famerp, UEA) | 403 ao nosso User-Agent; área do candidato                           |
| FCC (TRTs, TRF-3, SEFAZ-SP, DPE-SP)                              | robots bloqueia `/concursos/` e `*.pdf`                              |
| Quadrix, Instituto Access, anexos do IBFC                        | host `anexos.cdn.selecao.net.br` com robots `Disallow: /`            |
| IBFC 2024+, AOCP, Idecan                                         | login, caderno expirado ou Cloudflare challenge                      |
| UECE recente                                                     | senha e captcha                                                      |
| UFMG, UFPE, UEPB, UESPI, Unifesp                                 | sem prova geral própria (SiSU)                                       |
| UFPR, UFU, Acafe, UEMG, UEMA, UFSM                               | sem acervo oficial localizável sem JS ou robots; reinvestigar depois |

Se uma dessas fontes publicar o acervo de forma acessível, ou responder a um pedido de `docs/PEDIDOS-AUTORIZACAO.md`, ela volta para a fila.

## Totais

Questões no acervo por fonte, depois do passo 1 (concursos grandes, 2026-12-02). O número de cadernos fica entre parênteses.

| Fonte              | Provas                                                   | Questões |
| ------------------ | -------------------------------------------------------- | -------- |
| `cebraspe-pf`      | PF 2021: agente, escrivão, papiloscopista e delegado (4) | 274      |
| `cesgranrio-bb`    | Banco do Brasil 2021 e 2022/23, escriturário (2)         | 140      |
| `cebraspe-inss`    | INSS 2022 técnico, básicos e específicos (2)             | 120      |
| `cebraspe-prf`     | PRF 2021 (1)                                             | 112      |
| `cebraspe-tse`     | CNU da Justiça Eleitoral 2024, analistas e técnicos (2)  | 100      |
| `cesgranrio-caixa` | Caixa 2021, técnico bancário (1)                         | 60       |
| `cebraspe-stj`     | STJ 2024, conhecimentos básicos (1)                      | 50       |
| **Total**          |                                                          | **848**  |

Passo 2, vestibulares estaduais (2026-12-02):

| Fonte     | Provas                                                  | Questões |
| --------- | ------------------------------------------------------- | -------- |
| `upe-ssa` | UPE SSA 2026: SSA1 dias 1 e 2, SSA2 dia 1 (3)           | 64       |
| `uem`     | UEM Vestibular de Verão 2025, somatória (1)             | 43       |
| `uel`     | UEL 2027, conhecimentos gerais em inglês e espanhol (2) | 43       |
| `ueg`     | UEG 2027/1 (1)                                          | 37       |
| `udesc`   | Udesc 2026/1, matutino e vespertino (2)                 | 61       |
| **Total** |                                                         | **248**  |

Ficaram fora no passo 2:

- UPE SSA3 2026: não publicado.
- UPE SSA2 2026, 2º dia, e Udesc 2026/2: PDFs sem camada de texto.
- Uneb 2026: o gabarito definitivo só está numa área com login, bloqueada pelo robots.txt.

Itens com fórmula, tabela, código ou figura que não sai fiel no texto do PDF ficam fora. O motivo de cada um está na config do caderno.

### Cesgranrio: Petrobras e Transpetro (conferido em 2026-12-02)

- Petrobras: a Cesgranrio não tem cadernos Petrobras acessíveis (`petrobras.cesgranrio.org.br` não resolve; a busca no site principal não acha concurso Petrobras). A Petrobras 2023 de nível técnico é do Cebraspe (`PETROBRAS_23_NTJ`, `PETROBRAS_23_NM`) e entra por `cebraspe-petrobras`.
- Transpetro 2023: **acessível**, ao contrário do que a fila dizia. O portal `transpetro.cesgranrio.org.br` (evento 12, API pública `api/PortalEventoConteudos/publico/12`, sem login) traz Provas, Gabarito Final e Resposta aos Recursos de TRANSPETRO/PSP/MAR-2023.3, TERRA/NÍVEL SUPERIOR-2023.2 e TERRA/NÍVEL MÉDIO-2023.1 (PDF 200, links com SAS até 2036). Fica na fila como `cesgranrio-transpetro`.

### Vestibulares, 2026-12-08

Cadernos novos publicados em 2026-12-08 (PRs #190 a #252), cada um com o gabarito conferido em duas leituras e o lote inteiro lido contra o caderno. Em toda publicação o acervo novo foi comparado com o anterior: só entraram itens novos. A rodada foi encerrada nesse dia por decisão do autor.

| Fonte       | Provas                                                                                            | Cadernos | Questões  |
| ----------- | ------------------------------------------------------------------------------------------------- | -------- | --------- |
| `ufjf-pism` | UFJF PISM 2015 a 2026: módulos I, II e III (dias 1 e 2; em 2015, um caderno por módulo)           | 69       | 1.426     |
| `udesc`     | Udesc 2015/1 a 2020/1, 2023/2 e 2025/2, matutino e vespertino                                     | 25       | 1.354     |
| `upe-ssa`   | UPE SSA 1, 2 e 3 de 2023, 2024 e 2025                                                             | 16       | 795       |
| `ufla-pas`  | UFLA PAS: aplicações de 2016, 2018 e 2019, 2ª etapa do Grupo XXI (edição 2020) e 1ª etapa de 2022 | 15       | 681       |
| `uem`       | UEM: Inverno e Verão de 2023 e 2024, Inverno 2025 e Vestibular 2022 (somatória)                   | 6        | 430       |
| `ueg`       | UEG 2024/1, 2025/1 e 2026/1                                                                       | 3        | 168       |
| `uel`       | UEL 2026, Conhecimentos Gerais em Inglês e Espanhol                                               | 2        | 65        |
| **Total**   |                                                                                                   | **136**  | **4.919** |

Produção depois da rodada: 26.720 questões (eram 21.801).

Ficaram fora:

- **UFRGS inteira:** a capa dos cadernos proíbe a reprodução ("DIREITOS AUTORAIS RESERVADOS. PROIBIDA A REPRODUÇÃO, AINDA QUE PARCIAL, SEM AUTORIZAÇÃO PRÉVIA"). O 1º dia de 2027 chegou a ser publicado e saiu do ar no mesmo dia; ver a regra de 2026-12-08 em `FONTES-RESTRITAS.md`.
- **UEL 2025 e anteriores:** a página de cada seleção só lista as provas por uma chamada que o hook de segurança bloqueia; não contornamos.
- **UFRR 2027:** só o gabarito preliminar estava publicado.
- **Sem camada de texto:** Udesc 2025/1, 2024/2 e 2024/1 (matutino e vespertino) e 2019/1 vespertino; UPE SSA 2 2º dia e SSA 3 1º dia de 2025.
- **Fora do ar no site oficial:** UFLA PAS, aplicação de 2017; UFJF PISM 2010 a 2014.
- **Sem caderno publicado:** UFLA PAS, 3ª etapa de 2019.
- **Gabarito com duas respostas** (o acervo guarda uma por item): 11 questões do PISM (2019 a 2025).
- **Item com defeito no PDF oficial:** PISM 2026 Módulo I 2º dia, questão 12 (errata); PISM 2015 Módulo III, questões 38 e 39.

Fila que sobrou, para uma próxima rodada: UEM 2021 e anteriores (o importador já aceita o formato de caderno único com várias faixas), UPE SSA 2022 e anteriores, UFRR 2027 quando sair o gabarito definitivo, e o restante da fila das ondas 1 e 2 acima (Fuvest oficial, UFJF anteriores a 2015 se voltarem ao ar, Cebraspe restante).
