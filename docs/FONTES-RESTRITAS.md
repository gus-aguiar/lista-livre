# Fontes restritas (sem licença aberta)

Decisão do autor (2026-12-01): importar Fuvest, Unicamp, OAB e POSCOMP **assumindo o risco**, com mitigações. A pesquisa jurídica está em `docs/FONTES-VESTIBULARES-CONCURSOS.md`: nenhuma dessas provas tem licença aberta publicada pelo dono, e a licença declarada nos datasets não vale, porque quem os publicou não detém os direitos.

## O que foi importado

`npm run import:restritas` (`scripts/import-hf.mjs`) baixa os datasets do Hugging Face com revisão e SHA-256 fixados:

| Fonte (`source`)   | Dataset                                                                                                       | No arquivo do acervo                                                                                                                      | Fora (motivo em `foraDoAcervo`)                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fuvest`           | BLUEX                                                                                                         | 683                                                                                                                                       | 37 (alternativas em imagem, sem gabarito, gabarito sem alternativa)                                                                                                                                   |
| `unicamp`          | BLUEX                                                                                                         | 681                                                                                                                                       | 21                                                                                                                                                                                                    |
| `oab-fgv`          | eduagarcia/oab_exams                                                                                          | 2210                                                                                                                                      | 0                                                                                                                                                                                                     |
| `poscomp-sbc`      | maritaca-ai/poscomp                                                                                           | 138                                                                                                                                       | 2                                                                                                                                                                                                     |
| `cesgranrio-bb`    | cadernos oficiais (BB 01/2021 e BB 01/2022, Escriturário AC, Prova A, Gabarito 1), `npm run import:concursos` | 131 (65 + 66)                                                                                                                             | 9. BB 2021: 17, 18, 19, 27, 30 (fórmulas e tabela). BB 2022: 18, 19, 27, 60 (tabelas e fórmulas); a 33 entra anulada                                                                                  |
| `cesgranrio-caixa` | caderno oficial (Caixa 01/2021, Técnico Bancário Novo), `npm run import:concursos`                            | 58                                                                                                                                        | 2 (34, 35: frações nas alternativas que o texto do PDF não preserva)                                                                                                                                  |
| `cebraspe-pf`      | caderno oficial PF 2021 (Cebraspe), `npm run import:cebraspe`                                                 | Agente 99; Escrivão 99; Papiloscopista 96; Delegado 120 (itens 1–96 comuns a Agente, Escrivão e Papiloscopista; o banco guarda uma cópia) | Agente e Escrivão 21 cada (12 estatística com fórmulas, 3 conjuntos em tabela, 2 código-fonte, 4 com figura); Papiloscopista 24 (os mesmos 21, mais 111–112 com figura e 119 com equação); Delegado 0 |
| `upe-ssa`          | cadernos oficiais UPE SSA 2026: SSA 1 (1º e 2º dia) e SSA 2 (1º dia), `npm run import:vestibulares`           | 64 (21 + 16 + 27)                                                                                                                         | 81. Figura não reproduzida (requer-figura) e layout que a extração não representa (tabela, fórmula, figura com texto ao lado), motivo por questão em `foraDoAcervo`                                   |
| `uem`              | caderno oficial UEM Vestibular de Verão 2025 (P1), somatória, `npm run import:vestibulares`                   | 43 (11-en anulada)                                                                                                                        | 15 (13 com fórmulas: 31–33, 35–40, 47–50; 45 com equações em imagem; 44 `requer-figura`)                                                                                                              |
| `ueg`              | caderno oficial Vestibular UEG 2027/1 (processo 395), `npm run import:vestibulares`                           | 37 (35 anulada)                                                                                                                           | 19 (9 com figura: 2-en, 5, 11, 15, 18, 22, 34, 44, 46; 10 excluídas por fórmula, notação científica, tabela ou figura com texto ao lado: 13, 14, 17, 20, 26, 27, 31, 37, 38, 45)                      |
| `uel`              | caderno oficial UEL 2027, 1º dia (Conhecimentos Gerais, Tipo 1), `npm run import:vestibulares`                | Inglês 40; Espanhol 38 (1–55 comuns; o banco guarda uma cópia)                                                                            | Inglês 20, Espanhol 22 (figura, tabela, notação científica, radicais, nuclídeos, fórmulas)                                                                                                            |

`cesgranrio-bb` não vem de dataset: o caderno e o gabarito saem de `inscricao.cesgranrio.com.br` pelo `scripts/fetch-oficial.mjs` (robots.txt, rate limit, cache) e passam pelo importador por caderno (`scripts/import-encceja.mjs`), com fidelidade de tokens e revisão por hash. O gabarito é o definitivo: a resposta aos recursos (`recursos/bb0121_resprec.pdf`, conferida) diz que, para Escriturário – Agente Comercial, "não houve questão anulada nem alteração de gabarito". Atenção ao nome dos arquivos da Cesgranrio: em `provas/` fica o gabarito (uma página por versão) e em `gabarito/…GABARITO N.pdf` fica o caderno de cada versão. No BB 01/2022 (prova de 23/04/2023), a resposta aos recursos (`bb0122_resposta_recurso.pdf`) anula a questão 33 da Prova A, Gabarito 1, e o gabarito "Alterada em 12/05/2023" difere do preliminar só nela; a config usa o alterado.

`cesgranrio-caixa` segue o mesmo caminho (`inscricao.cesgranrio.com.br`, `scripts/fetch-oficial.mjs`, importador por caderno). Na Caixa 01/2021 (prova de 31/10/2021) há uma versão só do caderno; a resposta aos recursos (`caixa0121_recursos.pdf`, conferida) diz "Não houve alteração de gabarito nem anulação de questão", então o gabarito publicado (`provas/caixa0121_gabarito_tb.pdf`) é o definitivo.

`upe-ssa` não vem de dataset: o texto sai do caderno oficial baixado com `scripts/fetch-oficial.mjs` (robots.txt, rate limit, cache) e passa pelo importador por caderno (`scripts/import-encceja.mjs`), com fidelidade de tokens, revisão por hash e gabarito definitivo. Questões 17 e 40 estão anuladas no definitivo (entram com `answer.annulled`).

`uem` é somatória (`format: "somatoria"`): as proposições 01, 02, 04, 08 e 16 são as alternativas, `isCorrect` marca as que compõem a soma e `answer.letter` é a soma oficial. O gabarito definitivo (Edital n. 044/2025-CVU) usa fonte sem mapa Unicode e não tem texto extraível: foi transcrito na config a partir da página renderizada, conferido por OCR e pela soma das proposições (o importador recusa soma que não bate). As questões 11 a 14 existem em espanhol, francês e inglês (`11-es`, `11-fr`, `11-en`...). A numeração de linha da margem dos textos não entra na transcrição.

Lote 2026 completo do que está publicado em `processodeingresso.upe.pe.gov.br/processo2026/`: o SSA 3 2026 não tem caderno publicado (a aba está vazia), e o caderno do SSA 2, 2º dia, não tem camada de texto (o texto foi convertido em contornos), então não há o que conferir sem OCR e ele fica fora. Anuladas no gabarito definitivo, conferidas com as respostas aos recursos: SSA 1 2º dia 14, 15 e 29 (14 e 15 já estão fora por fórmula); SSA 2 1º dia nenhuma.
`ueg`: o gabarito definitivo (29/10/2026) traz a opção Espanhol/Inglês nas questões 1 a 4 (`1-es`, `1-en`...) e uma legenda: `*` = anulada (14 e 35, marcadas X) e `**` = alterada após recurso (22: C→D; 25: A→D; 30: B→A), com a letra definitiva já na grade. A grade tem colunas desalinhadas na camada de texto, então foi transcrita na config e conferida com a imagem e com o texto do PDF.

`uel`: a página de divulgação da COPS/UEL (seleção 400) tem, para cada tipo de prova, o par provisório e o par definitivo. O caderno importado é o do par provisório, porque a "prova definitiva" é a versão comentada, com justificativas no meio do texto. O gabarito é o "Oficial Definitivo", conferido também contra as "Alternativa correta" da versão comentada (60 de 60, nas duas línguas). Só foram seguidos links `download.php?Acesso=` que estão na página; páginas `Selecao/DetalharSelecao` não foram acessadas. A UEL usa a mesma regra de hífen da Cesgranrio (hífen real repetido na linha seguinte), mas não quebra URLs com hífen silábico: modo `repete-hifen-url`.

**Concursos (Cebraspe, FGV, FCC, Vunesp): nenhum dataset utilizável.** Os que existem são gerados por LLM ou não têm origem. Importar exigiria raspar os PDFs das bancas, o que fica registrado em `DECISOES-PENDENTES.md`.

## Mitigações

1. **Atribuição em cada questão**, com banca, ano, número e dataset da transcrição (`rights.attribution`).
2. **Marca de restrita:** `rights.restricted: true` e `rights.basis: "sem-licenca:decisao-do-autor"`. No detalhe da questão aparece "Sem licença aberta · direitos e remoção" no lugar do link da CC.
3. **Aviso de qualidade:** a transcrição é de terceiros e não foi conferida com o caderno oficial.
4. **Página `/direitos`**, com as fontes, a base de cada uma e o caminho para pedir remoção (issue com o modelo `remocao.md`).
5. **Flag por fonte:** o servidor só indexa uma fonte restrita listada em `ENABLED_RESTRICTED_SOURCES`, por exemplo `fuvest,unicamp,oab-fgv,poscomp-sbc`. **Padrão: nenhuma.** Fonte desligada não entra no SQLite (busca, estatística, questão por id e listas) e suas imagens em `/media` dão 404. Remover uma prova inteira é tirar o id da variável e reiniciar o container.
6. **Pedidos de autorização** redigidos em `docs/PEDIDOS-AUTORIZACAO.md`.

## Estado em produção

**Ligadas desde 2026-12-01**, pelo Gustavo: `ENABLED_RESTRICTED_SOURCES=fuvest,unicamp,oab-fgv,poscomp-sbc` no `/opt/lista-livre/.env`, com acervo público de 7395 questões. O `.env` anterior ficou em `/opt/lista-livre/.env.bak-2026-12-01`.

**Passo 1 do acervo amplo (2026-12-02):** entram `cebraspe-inss`, `cebraspe-prf`, `cebraspe-pf`, `cebraspe-tse`, `cebraspe-stj`, `cesgranrio-bb` e `cesgranrio-caixa`. O texto vem dos PDFs oficiais e foi conferido caderno a caderno. Ver `docs/ROADMAP-ACERVO.md`.

## Ligar em produção

```sh
ssh minha-vps
cd /opt/lista-livre
# acrescentar ao .env (chmod 600):
#   ENABLED_RESTRICTED_SOURCES=fuvest,unicamp,oab-fgv,poscomp-sbc
docker compose up -d --wait
curl -s https://lista.72-60-148-65.sslip.io/api/stats   # sources deve listar as fontes ligadas
```

Para desligar, apague a linha (ou tire o id da fonte) e rode `docker compose up -d --wait`.
