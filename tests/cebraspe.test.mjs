import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseGabaritoCE,
  splitItems,
  buildItems,
  labeledTexts,
  withCitedText,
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
