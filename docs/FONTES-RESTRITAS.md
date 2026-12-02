# Fontes restritas (sem licença aberta)

Decisão do autor (2026-12-01): importar Fuvest, Unicamp, OAB e POSCOMP **assumindo o risco**, com mitigações. A pesquisa jurídica está em `docs/FONTES-VESTIBULARES-CONCURSOS.md`: nenhuma dessas provas tem licença aberta publicada pelo dono, e a licença declarada nos datasets não vale, porque quem os publicou não detém os direitos.

## O que foi importado

`npm run import:restritas` (`scripts/import-hf.mjs`) baixa os datasets do Hugging Face com revisão e SHA-256 fixados:

| Fonte (`source`) | Dataset                                                                 | No arquivo do acervo | Fora (motivo em `foraDoAcervo`)                                                        |
| ---------------- | ----------------------------------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------- |
| `fuvest`         | BLUEX                                                                   | 683                  | 37 (alternativas em imagem, sem gabarito, gabarito sem alternativa)                    |
| `unicamp`        | BLUEX                                                                   | 681                  | 21                                                                                     |
| `oab-fgv`        | eduagarcia/oab_exams                                                    | 2210                 | 0                                                                                      |
| `poscomp-sbc`    | maritaca-ai/poscomp                                                     | 138                  | 2                                                                                      |
| `upe-ssa`        | caderno oficial UPE (SSA 1 2026, 1º dia), `npm run import:vestibulares` | 21                   | 28 (24 dependem de figura; 4 com layout que a extração não representa: 12, 28, 31, 33) |

`upe-ssa` não vem de dataset: o texto sai do caderno oficial baixado com `scripts/fetch-oficial.mjs` (robots.txt, rate limit, cache) e passa pelo importador por caderno (`scripts/import-encceja.mjs`), com fidelidade de tokens, revisão por hash e gabarito definitivo. Questões 17 e 40 estão anuladas no definitivo (entram com `answer.annulled`).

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
