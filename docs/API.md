# API local

Base: `http://localhost:3000/api`. Respostas em JSON. Sem autenticação: uso local apenas.

| Método | Rota                                                     | Retorno                                 |
| ------ | -------------------------------------------------------- | --------------------------------------- |
| GET    | `/stats`                                                 | `{total, years, disciplines}`           |
| GET    | `/questions?q=energia&discipline=&year=&page=1&limit=20` | `{items, total, page, pages}`           |
| GET    | `/questions/:id`                                         | Questão ou 404                          |
| GET    | `/lists`                                                 | Array de listas, mais recentes primeiro |
| GET    | `/lists/:id`                                             | Lista ou 404                            |
| POST   | `/lists`                                                 | Cria lista; status 201                  |
| PUT    | `/lists/:id`                                             | Atualização parcial; lista ou 404       |
| DELETE | `/lists/:id`                                             | Status 204 ou 404                       |

`q` pesquisa enunciado, alternativas, área e tags, ignorando acentos. Termos são combinados com AND e prefixos; `#` é normalizado como separador, não como operador de tag exclusiva. Filtro de área usa `matematica`, `linguagens`, `ciencias-humanas` ou `ciencias-natureza`. O limite máximo por página é 100.

Exemplo de criação:

```json
{
  "title": "Energia e sociedade",
  "teacher": "Professora Ana",
  "school": "Minha escola",
  "className": "3º ano",
  "instructions": "Leia com atenção.",
  "questionIds": []
}
```

Use IDs retornados pela busca. A ordem de `questionIds` define a ordem da impressão. Não são permitidos IDs repetidos ou inexistentes, nem mais de 500 questões por lista. Título é obrigatório. O servidor acrescenta `id`, `createdAt` e `updatedAt`.

Erros de validação retornam status 400 com `{ "error": "Mensagem" }`. Veja o esquema de questões em [SOURCES.md](SOURCES.md).

## Health

`GET /api/health` → `200 {"status":"ok","questions":2722,"acervo":"pronto","version":"0.1.0","demo":false}`; `503` quando o banco está vazio (`status: "empty"`) ou inacessível (`status: "error"`).

Com `DEMO_MODE=1`, `/api/lists` é isolado por visitante (cookie `ll_visitor` assinado), escritas têm rate limit por IP (`429`) e há limite de listas por visitante (`409`).

## Métricas agregadas (STRATEGY H9)

- `POST /api/metrics/impressao` e `POST /api/metrics/docx` → `204`. O app chama ao imprimir e ao baixar o `.docx`; qualquer outro evento dá `404`. No modo demo vale o mesmo limite por IP das listas.
- A criação de lista (`POST /api/lists`) também conta, como `lista-criada`.
- `GET /api/metrics?days=30` → `[{ "day": "2026-12-01", "event": "impressao", "n": 3 }]`.

- Com a lista só de fonte aberta, o app manda também `impressao-so-abertas` ou `docx-so-abertas`.
- Impressão com 2 ou 4 versões da prova manda também `impressao-versoes` (e `impressao-versoes-so-abertas`).
- `lista-montada` conta quando uma lista recebe a primeira questão (na criação ou depois).
- `GET /api/metrics/resumo?days=30` → `{ "dias": 30, "janela": { "impressao": 29 }, "desdeOInicio": { "impressao": 31 }, "primeiroDia": "2026-12-01" }`: totais por evento.

Só se guarda a contagem por dia e evento: nenhum IP, cookie, id de visitante ou script de terceiros.

## Fontes e classe de direitos

`GET /api/sources` → `{ total, abertas, restritas, fontes: [{ id, total, classe, licenca, licencaUrl, aviso }] }`. `classe` é `aberta` (licença aberta publicada pelo dono) ou `restrita` (todo o resto, inclusive fonte sem registro). O registro fica em `server/fontes-direitos.mjs` e segue `docs/AUDITORIA-AVISOS-DIREITOS.md`.

`/api/questions` e `/api/stats` aceitam `classe=aberta` ou `classe=restrita`. Qualquer função paga deve usar só `classe=aberta` (ver `docs/DESENHO-CONTA-E-PLANO-PAGO.md`).

## Página de entrada

`/conheca` só existe com `LANDING_PAGE=1`. Sem a variável (padrão), `/conheca` e os arquivos dela respondem `404`.

## Recursos de interface atrás de chave

`RECURSOS` é uma lista separada por vírgula; vazia por padrão. `/api/stats` devolve a lista em `recursos` e o app só mostra o que estiver nela.

- `so-abertas`: caixa "Só fontes abertas" nos filtros e na janela "Montar prova para mim" (manda `classe=aberta`), com uma linha que explica o que é e, ligada, quantas questões ficam e saem.
- `folha-respostas`: caixa "Incluir folha de respostas" na prévia; a folha sai em página própria, com uma linha de bolinhas por questão, em blocos de 45 (um bloco por página A4). Não entra no `.docx`.
