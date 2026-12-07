import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseGabaritoCE,
  splitItems,
  buildItems,
  labeledTexts,
  withCitedText,
  cutJustificativa,
  blocksFromCrops,
  stripLineNumbers,
} from "../scripts/import-cebraspe.mjs";

test("gabarito C/E: X é anulado e 0 é célula vazia", () => {
  const a = parseGabaritoCE("    Item   1  2  3  0\n Gabarito   C  E  X  0\n");
  assert.deepEqual(a, { 1: "C", 2: "E", 3: null });
});

test("itens: comando rente à margem vira contexto; continuação recuada fica no item", () => {
  const text = [
    "Julgue os itens a seguir.",
    "1 Primeira linha do item",
    "     continua aqui.",
    "2 Segundo item.",
    "Julgue os próximos itens.",
    "3 Terceiro item 2022 com número.",
  ].join("\n");
  const blocks = splitItems([{ page: 1, text }], { first: 1, last: 3 });
  assert.deepEqual(
    blocks.map((b) => [b.kind, b.number ?? null, b.lines.join(" ")]),
    [
      ["context", null, "Julgue os itens a seguir."],
      ["item", 1, "Primeira linha do item continua aqui."],
      ["item", 2, "Segundo item."],
      ["context", null, "Julgue os próximos itens."],
      ["item", 3, "Terceiro item 2022 com número."],
    ],
  );
});

test("contextStarts abre texto de apoio mesmo recuado", () => {
  const text =
    "1 Item um.\n     Ao realizar algo\n     segue o texto.\n2 Item dois.";
  const blocks = splitItems([{ page: 1, text }], { first: 1, last: 2 }, [
    /^Ao realizar/,
  ]);
  assert.equal(blocks[1].kind, "context");
  assert.equal(blocks[2].number, 2);
});

test("numeroSozinho: número esperado sozinho na linha abre o item", () => {
  const text = [
    "Julgue os itens a seguir.",
    "1 Primeiro item.",
    "2",
    "     Considere a planilha precedente.",
  ].join("\n");
  const sem = splitItems([{ page: 1, text }], { first: 1, last: 2 });
  assert.equal(sem.filter((b) => b.kind === "item").length, 1);
  const com = splitItems([{ page: 1, text }], { first: 1, last: 2 }, [], {
    numeroSozinho: true,
  });
  assert.deepEqual(
    com.map((b) => [b.kind, b.number ?? null, b.lines.join(" ")]),
    [
      ["context", null, "Julgue os itens a seguir."],
      ["item", 1, "Primeiro item."],
      ["item", 2, "Considere a planilha precedente."],
    ],
  );
});

test("item vira questão certo/errado restrita com atribuição à banca", () => {
  const blocks = [
    { kind: "context", lines: ["Julgue."], page: 1 },
    { kind: "item", number: 1, lines: ["Afirmação."], page: 1 },
    { kind: "item", number: 2, lines: ["Outra."], page: 1 },
  ];
  const config = {
    idPrefix: "x",
    edicao: 2022,
    discipline: "d",
    exame: {
      nome: "INSS",
      source: "cebraspe-inss",
      kind: "concurso",
      banca: "Cebraspe",
      orgao: "INSS",
    },
    caderno: { nome: "CB", url: "https://c/p.pdf" },
    gabarito: { url: "https://c/g.pdf" },
  };
  const [q1, q2] = buildItems(blocks, {
    config,
    answers: { 1: "E", 2: null },
    retrievedAt: "2026-12-02",
    hashes: { caderno: "a", gabarito: "b" },
  });
  assert.equal(q1.format, "certo-errado");
  assert.equal(q1.context, "Julgue.");
  assert.equal(q2.context, "Julgue.");
  assert.deepEqual(
    q1.alternatives.map((a) => [a.letter, a.isCorrect]),
    [
      ["C", false],
      ["E", true],
    ],
  );
  assert.equal(q2.answer.annulled, true);
  assert.equal(q1.rights.restricted, true);
  assert.equal(q1.rights.owner, "Cebraspe");
  assert.match(
    q1.rights.attribution,
    /^Cebraspe \/ INSS\. INSS 2022, CB, item 1/,
  );
});

test("comando que cita texto rotulado recebe o texto", () => {
  const blocks = [
    {
      kind: "context",
      lines: [
        "Texto 1A1-I",
        "Era uma vez.",
        "Julgue os itens sobre o texto 1A1-I.",
      ],
      page: 1,
    },
    { kind: "item", number: 1, lines: ["A."], page: 1 },
    {
      kind: "context",
      lines: ["Considerando o texto 1A1-I, julgue."],
      page: 1,
    },
    { kind: "item", number: 2, lines: ["B."], page: 1 },
  ];
  const config = {
    idPrefix: "x",
    edicao: 2024,
    discipline: "d",
    exame: {
      nome: "X",
      source: "s",
      kind: "concurso",
      banca: "Cebraspe",
      orgao: "O",
    },
    caderno: { nome: "CB", url: "u" },
    gabarito: { url: "g" },
  };
  const [q1, q2] = buildItems(blocks, {
    config,
    answers: { 1: "C", 2: "E" },
    retrievedAt: "d",
    hashes: {},
  });
  assert.equal(
    q1.context,
    "Texto 1A1-I Era uma vez. Julgue os itens sobre o texto 1A1-I.",
  );
  assert.equal(
    q2.context,
    "Texto 1A1-I Era uma vez. Considerando o texto 1A1-I, julgue.",
  );
});

test("número no meio de texto rotulado, antes do comando, não abre item", () => {
  const text =
    "Texto X1\nRui Barbosa – 6 votos; Alcamim –\n1 voto.\nJulgue os itens.\n1 Item um.";
  const blocks = splitItems([{ page: 1, text }], { first: 1, last: 1 });
  assert.equal(blocks.filter((b) => b.kind === "item").length, 1);
  assert.equal(blocks.at(-1).lines[0], "Item um.");
});

test("texto rotulado em inglês (Text CG2A2) é citado sem o comando dos itens anteriores", () => {
  const texts = labeledTexts([
    {
      kind: "context",
      lines: [
        "Text CG2A2",
        "Once upon a time.",
        "Judge the following items according to the ideas presented in",
        "text CG2A2.",
      ],
    },
  ]);
  assert.deepEqual(texts, { CG2A2: ["Text CG2A2", "Once upon a time."] });
  assert.deepEqual(
    withCitedText(
      ["Concerning grammar in text CG2A2, judge the items."],
      texts,
    ),
    [
      "Text CG2A2",
      "Once upon a time.",
      "Concerning grammar in text CG2A2, judge the items.",
    ],
  );
});

test("cortarJustificativa: a justificativa sai do item, mesmo no meio da linha", () => {
  const blocks = [
    { kind: "context", lines: ["Julgue os itens."] },
    {
      kind: "item",
      number: 51,
      lines: [
        "A pena é incabível pelo ato",
        "praticado.JUSTIFICATIVA - ERRADO. A",
        "Lei n.º 8.112/1990 prevê.",
      ],
    },
    {
      kind: "item",
      number: 52,
      lines: ["O ato cumpre o requisito.", "JUSTIFICATIVA", "- CERTO. Sim."],
    },
    {
      kind: "item",
      number: 53,
      lines: ["Suporta Linux.", "ERRADO. O Hyper-V dá suporte."],
    },
    {
      kind: "item",
      number: 54,
      lines: ["X e S são não correlacionadas.", "ITEM ANULADO."],
    },
    { kind: "item", number: 55, lines: ["Sem justificativa."] },
  ];
  assert.deepEqual(cutJustificativa(blocks), [55]);
  assert.deepEqual(blocks[1].lines, [
    "A pena é incabível pelo ato",
    "praticado.",
  ]);
  assert.deepEqual(blocks[2].lines, ["O ato cumpre o requisito."]);
  assert.deepEqual(blocks[3].lines, ["Suporta Linux."]);
  assert.deepEqual(blocks[4].lines, ["X e S são não correlacionadas."]);
  assert.deepEqual(blocks[0].lines, ["Julgue os itens."]);
});

test("semCamadaDeTexto: itens saem dos recortes; item sem recorte é erro", () => {
  const box = (page) => ({ page, x: 24, y: 50, w: 272, h: 20 });
  const config = {
    items: { first: 1, last: 2 },
    questions: {
      1: { imageOnly: { recortes: [box(2), box(2)] } },
      2: { imageOnly: { recortes: [box(2), box(3)] } },
    },
  };
  assert.deepEqual(
    blocksFromCrops(config).map((b) => [b.number, b.page, b.lines.length]),
    [
      [1, 2, 0],
      [2, 3, 0],
    ],
  );
  delete config.questions[2];
  assert.throws(
    () => blocksFromCrops(config),
    /Item 2: caderno sem camada de texto/,
  );
});

test("numeracaoDeLinha: número de linha não abre item e sai do texto", () => {
  const text = [
    "\\t/1      Nova Iorque já foi vista como uma das",
    "     metrópoles mais perigosas. Mas esse",
    " 4   cenário mudou.",
    "          Uma das medidas adotadas pela",
    " 7   prefeitura ficou conhecida.",
    "                   Internet: <www.bbc.com> (com",
    "                   adaptações).",
    "No que se refere ao texto, julgue os itens.",
    "4 Seria mantida a correção.",
  ].join("\n");
  const columns = [{ page: 2, text }];
  // Sem a opção, a linha 4 do texto vira o item 4.
  const sem = splitItems(columns, { first: 4, last: 4 });
  assert.equal(sem[1].number, 4);
  assert.equal(sem[1].lines[0], "cenário mudou.");
  const blocks = splitItems(columns, { first: 4, last: 4 }, [], {
    numeracaoDeLinha: true,
  });
  assert.deepEqual(
    blocks.map((b) => b.kind + (b.number ?? "")),
    ["context", "item4"],
  );
  stripLineNumbers(blocks);
  assert.deepEqual(blocks[0].lines, [
    "Nova Iorque já foi vista como uma das",
    "metrópoles mais perigosas. Mas esse",
    "cenário mudou.",
    "",
    "Uma das medidas adotadas pela",
    "prefeitura ficou conhecida.",
    "",
    "Internet: <www.bbc.com> (com",
    "adaptações).",
    "",
    "No que se refere ao texto, julgue os itens.",
  ]);
});

test("fonteEmBloco: referência em várias linhas fica num parágrafo e o comando abre outro", () => {
  const text = [
    "Texto de apoio que ocupa a linha inteira da coluna.",
    "                    Fulano de Tal. Título da obra citada em",
    "                    duas linhas (com adaptações).",
    "Considerando o texto precedente, julgue os itens a seguir.",
    "1 Item um.",
  ].join("\n");
  const sem = splitItems([{ page: 1, text }], { first: 1, last: 1 }, [], {
    fonteEmBloco: false,
  });
  assert.deepEqual(sem[0].lines.slice(2), [
    "Fulano de Tal. Título da obra citada em",
    "",
    "duas linhas (com adaptações).",
    "Considerando o texto precedente, julgue os itens a seguir.",
  ]);
  const com = splitItems([{ page: 1, text }], { first: 1, last: 1 }, [], {
    fonteEmBloco: true,
  });
  const paragrafos = com[0].lines
    .join("\n")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim());
  assert.equal(
    paragrafos.at(-2),
    "Fulano de Tal. Título da obra citada em duas linhas (com adaptações).",
  );
  assert.equal(
    paragrafos.at(-1),
    "Considerando o texto precedente, julgue os itens a seguir.",
  );
  assert.equal(com[1].number, 1);
});

test("blocoEmParagrafo: bloco de contexto que continua o anterior abre parágrafo", () => {
  const blocks = [
    { kind: "context", lines: ["Texto de apoio."], page: 1 },
    { kind: "context", lines: ["Julgue o item."], page: 1 },
    { kind: "item", number: 1, lines: ["Afirmação."], page: 1 },
  ];
  const config = {
    idPrefix: "x",
    edicao: 2018,
    discipline: "d",
    exame: {
      nome: "PF",
      source: "cebraspe-pf",
      kind: "concurso",
      banca: "Cebraspe",
      orgao: "PF",
    },
    caderno: { nome: "CB", url: "https://c/p.pdf" },
    gabarito: { url: "https://c/g.pdf" },
  };
  const run = (extra) =>
    buildItems(blocks, {
      config: { ...config, ...extra },
      answers: { 1: "C" },
      retrievedAt: "2026-12-07",
      hashes: { caderno: "a", gabarito: "b" },
    })[0].context;
  assert.equal(
    run({ blocoEmParagrafo: false }),
    "Texto de apoio. Julgue o item.",
  );
  assert.equal(run({}), "Texto de apoio.\n\nJulgue o item.");
});
