import test from "node:test";
import assert from "node:assert/strict";
import {
  splitQuestions,
  splitAlternatives,
  toParagraphs,
  parseGabarito,
  fidelity,
  containsRun,
  buildQuestion,
  lineHash,
  parseGabaritoColunas,
  letterOf,
  squashSpaces,
} from "../scripts/import-encceja.mjs";

// Synthetic text shaped like a pdftotext column; no INEP content.
const column = `*ABC123*
QUESTÃO 1
A cidade fictícia de Vale Azul
cresceu ao redor do rio.
SILVA, A. Cidades inventadas. São Paulo: Exemplo, 2020 (adaptado).

A expansão descrita no texto
está associada à
A presença de água
para abastecimento.
B chegada da ferrovia.
C criação de feiras.
D mudança do clima.
QUESTÃO 2
Rótulo da figura
Lua cheia
Sol posto
Disponível em: www.exemplo.org. Acesso em: 1 jan. 2020.

Qual verso fala do mar?
A Primeiro.
B Segundo.
C Terceiro.
D Quarto.
`;
const config = {
  idPrefix: "teste-2020",
  edicao: 2020,
  aplicacao: "regular-nacional",
  nivel: "ensino-medio",
  discipline: "ciencias-humanas",
  caderno: {
    nome: "Caderno de teste",
    url: "https://x.test/c.pdf",
    sha256: "c",
  },
  gabarito: { url: "https://x.test/g.pdf", sha256: "g" },
  questions: {
    2: { figure: true, dropLineHashes: [lineHash("Rótulo da figura")] },
  },
};
const answers = { 1: "A", 2: null };
const raws = splitQuestions([{ page: 4, text: column }]);

test("splitQuestions skips barcodes and keeps the page", () => {
  assert.deepEqual(
    raws.map((q) => [q.number, q.page]),
    [
      [1, 4],
      [2, 4],
    ],
  );
  assert.ok(!raws[0].lines.some((l) => l.includes("ABC123")));
});

test("splitAlternatives reads markers from the end", () => {
  // "A cidade..." starts with "A " but is not an alternative.
  const { body, alternatives } = splitAlternatives(raws[0].lines);
  assert.equal(body[0], "A cidade fictícia de Vale Azul");
  assert.deepEqual(alternatives[0], {
    letter: "A",
    text: "presença de água para abastecimento.",
  });
  assert.equal(alternatives[3].text, "mudança do clima.");
  assert.throws(() => splitAlternatives(["A só uma"]), /Alternativa D/);
});

test("toParagraphs separates credits, titles and keeps verse breaks", () => {
  const lines = [
    "Título",
    "Verso um",
    "Verso dois",
    "AUTOR, B. Livro. 2001.",
    "",
    "Comando",
    "longo",
  ];
  assert.deepEqual(toParagraphs(lines, { verse: true, titleLines: 1 }), [
    { kind: "text", text: "Título" },
    { kind: "text", text: "Verso um  \nVerso dois" },
    { kind: "credit", text: "AUTOR, B. Livro. 2001." },
    { kind: "text", text: "Comando longo" },
  ]);
});

test("toParagraphs: sigla ou século no meio da frase não abre crédito", () => {
  const prosa = [
    "Contexto da questão.",
    "",
    "O salário mínimo deve ficar menor em função da variação do",
    "INPC. Isso porque a regra de reajuste do mínimo prevê",
    "a correção pelo INPC. Entre o final do século XVIII e do século",
    "XIX, as implicações liberais foram rechaçadas.",
    "KRUGMAN, P. R. Is free trade passé? 1987.",
    "",
    "Comando",
  ];
  assert.deepEqual(toParagraphs(prosa), [
    { kind: "text", text: "Contexto da questão." },
    {
      kind: "text",
      text:
        "O salário mínimo deve ficar menor em função da variação do " +
        "INPC. Isso porque a regra de reajuste do mínimo prevê " +
        "a correção pelo INPC. Entre o final do século XVIII e do século " +
        "XIX, as implicações liberais foram rechaçadas.",
    },
    { kind: "credit", text: "KRUGMAN, P. R. Is free trade passé? 1987." },
    { kind: "text", text: "Comando" },
  ]);
  // Depois de frase encerrada, sigla em caixa alta continua sendo crédito.
  assert.deepEqual(
    toParagraphs([
      "Texto do trecho.",
      "IPEA. Avaliação da política.",
      "",
      "Comando",
    ]),
    [
      { kind: "text", text: "Texto do trecho." },
      { kind: "credit", text: "IPEA. Avaliação da política." },
      { kind: "text", text: "Comando" },
    ],
  );
});

test("parseGabarito reads answers and annulled items", () => {
  assert.deepEqual(parseGabarito("  QUESTÕES GABARITO\n  31   B\n  32   *\n"), {
    31: "B",
    32: null,
  });
  assert.throws(() => parseGabarito("nada"), /vazio/);
});

test("fidelity accepts only the same tokens in the same order", () => {
  const source = ["O rio", "corre.", "", "A mar."];
  assert.equal(fidelity("O rio corre.\nA mar.", source).ok, true);
  assert.equal(fidelity("O rio corre muito.\nA mar.", source).ok, false);
  assert.equal(fidelity("O corre rio.\nA mar.", source).ok, false);
  assert.equal(fidelity("O rio corre.", source).ok, false);
  assert.equal(fidelity("O rio corre!\nA mar.", source).ok, false);
});

test("containsRun ignores spacing but not characters", () => {
  assert.ok(containsRun("x asformasde dominação y", "as formas de dominação"));
  assert.ok(!containsRun("as formas de denominação", "as formas de dominação"));
});

test("squashSpaces junta espaços da linha justificada e mantém o verso", () => {
  assert.equal(
    squashSpaces("podem ser totalmente  substituídos  por"),
    "podem ser totalmente substituídos por",
  );
  assert.equal(squashSpaces("Nem medo,  \nnem fogo"), "Nem medo,  \nnem fogo");
});

test("buildQuestion is literal, attributed and licensed", () => {
  const q = buildQuestion(raws[0], {
    config,
    answers,
    retrievedAt: "2026-11-27T00:00:00Z",
  });
  assert.equal(q.id, "teste-2020-1");
  assert.equal(q.status, "revisado");
  assert.equal(
    q.context,
    "A cidade fictícia de Vale Azul cresceu ao redor do rio.\n\nSILVA, A. Cidades inventadas. São Paulo: Exemplo, 2020 (adaptado).",
  );
  assert.equal(
    q.alternativesIntroduction,
    "A expansão descrita no texto está associada à",
  );
  assert.equal(q.alternatives.find((a) => a.isCorrect).letter, "A");
  assert.equal(q.rights.basis, "licenca:CC-BY-ND-3.0");
  assert.match(
    q.rights.attribution,
    /^INEP\. ENCCEJA 2020, Caderno de teste, questão 1\. https:\/\/x\.test\/c\.pdf$/,
  );
  assert.deepEqual(q.rights.thirdPartyExcerpts, [
    {
      credito:
        "SILVA, A. Cidades inventadas. São Paulo: Exemplo, 2020 (adaptado).",
    },
  ]);
  assert.equal(q.sourceUrl, "https://x.test/c.pdf#page=4");
  assert.equal(q.exam.banca, "INEP");
  assert.deepEqual(q.qualityWarnings, []);
});

test("buildQuestion drops only reviewed figure lines and flags the figure", () => {
  const q = buildQuestion(raws[1], { config, answers, retrievedAt: "x" });
  assert.equal(q.status, "requer-figura");
  assert.ok(!q.context.includes("Rótulo da figura"));
  assert.ok(q.context.startsWith("Lua cheia Sol posto"));
  assert.equal(q.answer.annulled, true);
  assert.equal(q.alternatives.filter((a) => a.isCorrect).length, 0);
  assert.equal(q.qualityWarnings.length, 2);
  const wrong = {
    ...config,
    questions: { 2: { dropLineHashes: [lineHash("linha que não existe")] } },
  };
  assert.throws(
    () => buildQuestion(raws[1], { config: wrong, answers, retrievedAt: "x" }),
    /0 linhas de figura removidas, esperado 1/,
  );
});

test("figuras: INEP vira imagem revisada; terceiros e skip ficam fora", () => {
  const raw = raws[1];
  const base = { dropLineHashes: [lineHash("Rótulo da figura")] };
  const build = (review) =>
    buildQuestion(raw, {
      config: { ...config, questions: { 2: { ...base, ...review } } },
      answers,
      retrievedAt: "t",
    });
  const own = build({ figure: true, figures: [{ x: 1, y: 2, w: 3, h: 4 }] });
  assert.equal(own.status, "revisado");
  assert.deepEqual(own.files, ["/media/encceja/teste-2020-2-1.png"]);
  assert.equal(own.figures[0].page, 4);
  assert.ok(!own.qualityWarnings.some((w) => /não reproduzida/.test(w)));
  const third = build({ figure: true, figureThirdParty: "Fulano/Agência" });
  assert.equal(third.status, "figura-de-terceiros");
  assert.equal(third.statusReason, "Fulano/Agência");
  assert.equal(build({ figure: true }).status, "requer-figura");
  assert.equal(build({ skip: "fração empilhada" }).status, "excluida");
});

test("dropLineHashes repetido remove uma linha por ocorrência listada", () => {
  const raw = {
    number: 9,
    page: 1,
    lines: [
      "N",
      "Texto",
      "N",
      "",
      "Comando",
      "A um.",
      "B dois.",
      "C três.",
      "D quatro.",
    ],
  };
  const h = lineHash("N");
  const build = (dropLineHashes) =>
    buildQuestion(raw, {
      config: { ...config, questions: { 9: { dropLineHashes } } },
      answers: { 9: "A" },
      retrievedAt: "t",
    });
  assert.equal(build([h, h]).context, "Texto");
  assert.throws(
    () => build([h, h, h]),
    /2 linhas de figura removidas, esperado 3/,
  );
});

test("quebras de parágrafo vêm do vão entre blocos do bbox, sem mudar palavras", async () => {
  const { bboxLines, withParagraphBreaks } =
    await import("../scripts/import-encceja.mjs");
  const w = (x, y, t) =>
    `<word xMin="${x}" yMin="${y}" xMax="${x + 40}" yMax="${y + 12}">${t}</word>`;
  // Dois blocos na coluna (vão de 8 pt) e um fora do recorte (x = 400).
  const xml = `<flow><block xMin="0" yMin="10" xMax="200" yMax="36">
    <line>${w(10, 10, "Primeira")}${w(60, 10, "estrofe")}</line>
    <line>${w(10, 24, "segue")}</line></block>
    <block xMin="0" yMin="44" xMax="200" yMax="56"><line>${w(10, 44, "Segunda")}</line></block>
    <block xMin="400" yMin="60" xMax="500" yMax="72"><line>${w(400, 60, "Fora")}</line></block></flow>`;
  const lines = bboxLines(xml, { x: 0, y: 0, w: 280, h: 700 });
  assert.deepEqual(
    lines.map((l) => [l.key, l.breakBefore]),
    [
      ["Primeira estrofe", false],
      ["segue", false],
      ["Segunda", true],
    ],
  );
  assert.equal(
    withParagraphBreaks("Primeira estrofe\nsegue\nSegunda\nsem par", lines),
    "Primeira estrofe\nsegue\n\nSegunda\nsem par",
  );
});

test("gabarito em grade: ENADE e Revalida, com anuladas", async () => {
  const { parseGabaritoGrid } = await import("../scripts/import-encceja.mjs");
  assert.deepEqual(
    parseGabaritoGrid("Gabarito Definitivo\n 1  2   3\nC  A  ANULADO\n"),
    { 1: "C", 2: "A", 3: null },
  );
  assert.deepEqual(
    parseGabaritoGrid("Questão  21  22  23\n\nGabarito  C  B  -\n"),
    { 21: "C", 22: "B", 23: null },
  );
  assert.throws(() => parseGabaritoGrid("nada"), /vazio/);
});

test("itens de lista ganham quebra de linha sem mudar o texto", async () => {
  const { joinProse, toParagraphs } =
    await import("../scripts/import-encceja.mjs");
  assert.equal(
    joinProse(["Considere:", "• um", "item longo", "I. dois", "a) três"]),
    "Considere:  \n• um item longo  \nI. dois  \na) três",
  );
  assert.equal(toParagraphs(["Uma linha", "outra"])[0].text, "Uma linha outra");
});

test("faixas: Formação Geral do ENADE com outra disciplina e sem curso", async () => {
  const { disciplineFor } = await import("../scripts/import-encceja.mjs");
  const cfg = {
    discipline: "direito",
    faixas: [{ de: 1, ate: 15, discipline: "formacao-geral", curso: null }],
  };
  assert.deepEqual(disciplineFor(cfg, 3), {
    discipline: "formacao-geral",
    curso: null,
  });
  assert.deepEqual(disciplineFor(cfg, 16), {
    discipline: "direito",
    curso: undefined,
  });
});

test("questão discursiva encerra a anterior e não vira questão", () => {
  const qs = splitQuestions([
    {
      page: 1,
      text: "QUESTÃO 1\nTexto\nA a\nB b\nC c\nD d\nQUESTÃO DISCURSIVA 1\nRedija\nQUESTÃO 2\nOutro",
    },
  ]);
  assert.deepEqual(
    qs.map((q) => q.number),
    [1, 2],
  );
  assert.ok(!qs[0].lines.includes("Redija"));
});

test("letras soltas do Revalida são reemparelhadas com os textos", async () => {
  const { pairBareLetters } = await import("../scripts/import-encceja.mjs");
  const lines = [
    "Comando",
    "",
    "A",
    "B",
    "C",
    "D",
    "Um.",
    "Dois.",
    "Três.",
    "Quatro.",
  ];
  assert.deepEqual(pairBareLetters(lines), [
    "Comando",
    "",
    "A Um.",
    "B Dois.",
    "C Três.",
    "D Quatro.",
  ]);
  // Texto de alternativa em mais de uma linha: não mexe.
  const long = [
    "A",
    "B",
    "C",
    "D",
    "Um",
    "continua",
    "Dois.",
    "Três.",
    "Quatro.",
  ];
  assert.deepEqual(pairBareLetters(long), long);
});

test("hífen real no fim da linha junta a palavra seguinte sem espaço", async () => {
  const { joinHyphenated } = await import("../scripts/import-encceja.mjs");
  assert.equal(
    joinHyphenated(
      "vai ao pronto-\nsocorro com dor\nhttps://x.br/a-\nb-c. Acesso",
    ),
    "vai ao pronto-socorro\ncom dor\nhttps://x.br/a-b-c.\nAcesso",
  );
  // Travessão isolado ou linha vazia em seguida: não mexe.
  assert.equal(joinHyphenated("texto -\nsegue"), "texto -\nsegue");
  assert.equal(joinHyphenated("fim-\n\ncomeço"), "fim-\n\ncomeço");
});

test("prova restrita: atribuição à banca e marca de restrita", async () => {
  const { rightsFor, splitQuestions } =
    await import("../scripts/import-encceja.mjs");
  const r = rightsFor(
    {
      nome: "SSA 1",
      banca: "UPE",
      orgao: "Universidade de Pernambuco",
      restricted: true,
    },
    { edicao: 2026, caderno: { nome: "1º dia", url: "https://x/p.pdf" } },
    7,
    [{ kind: "credit", text: "AUTOR. Livro." }],
  );
  assert.equal(r.restricted, true);
  assert.equal(r.basis, "sem-licenca:decisao-do-autor");
  assert.match(
    r.attribution,
    /^UPE \/ Universidade de Pernambuco\. SSA 1 2026, 1º dia, questão 7/,
  );
  assert.equal(r.thirdPartyExcerpts.length, 1);
  const qs = splitQuestions(
    [{ page: 1, text: "Questão 01\nTexto\nQuestão 02\nOutro" }],
    /^Questão (\d+)$/,
  );
  assert.deepEqual(
    qs.map((q) => q.number),
    [1, 2],
  );
});

test("gabarito em colunas (UPE): NULA anulada e segunda resposta vira variante", () => {
  const text = [
    "QUESTÃO ALTERNATIVA   QUESTÃO ALTERNATIVA",
    "   17     NULA           40     NULA",
    "   19      D             41      A",
    "        Inglês Espanhol  43      E",
    "   20      D      E      44      A",
  ].join("\n");
  const a = parseGabaritoColunas(text, "es");
  assert.equal(a[17], null);
  assert.equal(a[40], null);
  assert.equal(a[19], "D");
  assert.equal(a[20], "D");
  assert.equal(a["20-es"], "E");
  assert.equal(a[44], "A");
});

test("seções, variante de língua, sequência e texto-base comum", () => {
  const pages = [
    {
      page: 1,
      text: [
        "Questões de 01 a 02",
        "1. Primeira questão",
        "a) x",
        "e) y",
        "",
        "Texto base. Responda às questões 2 e 3.",
        "2. Segunda",
        "1. item numerado do texto",
        "e) z",
        "3. Terceira",
        "e) w",
        "Questões de 2 a 3 (Opção Espanhol)",
        "2. Segunda es",
        "e) k",
      ].join("\n"),
    },
  ];
  const qs = splitQuestions(pages, /^(\d{1,2})\.? /, {
    secao: /^Questões de (\d+) a \d+(?: \(Opção (\S+)\))?$/,
    sequencial: true,
    variantes: { Espanhol: "es" },
    textoBase: /quest(?:ão|ões)\s+(\d+)(?:\s+e\s+(\d+))?/i,
    ultimaLetra: "e)",
  });
  assert.deepEqual(
    qs.map((q) => q.key ?? q.number),
    [1, 2, 3, "2-es"],
  );
  assert.deepEqual(qs[0].lines, ["Primeira questão", "a) x", "e) y"]);
  assert.equal(qs[1].lines[0], "Texto base. Responda às questões 2 e 3.");
  assert.ok(qs[1].lines.includes("1. item numerado do texto"));
  assert.equal(qs[2].lines[0], "Texto base. Responda às questões 2 e 3.");
  assert.equal(qs[3].lines[0], "Segunda es");
  assert.equal(letterOf("a)"), "A");
});

test("Cesgranrio: gabarito em pares e letras entre parênteses", async () => {
  const { parseGabaritoPares, letterOf } =
    await import("../scripts/import-encceja.mjs");
  const text = "    1- C        2- D        3 - *\n   10 - E       11 - B\n";
  assert.deepEqual(parseGabaritoPares(text), {
    1: "C",
    2: "D",
    3: null,
    10: "E",
    11: "B",
  });
  assert.equal(letterOf("(A)"), "A");
  assert.equal(letterOf("b)"), "B");
});

test("hífen repetido: quebra silábica sai, hífen real fica um só", async () => {
  const { joinHyphenated } = await import("../scripts/import-encceja.mjs");
  const text = [
    "uma instituição finan-",
    "ceira pergunta se começa-",
    "-se hoje no endereço eco-",
    "nomia/us-50-",
    "",
    "-fim.html>.",
  ].join("\n");
  assert.equal(
    joinHyphenated(text, "repete-hifen"),
    [
      "uma instituição financeira",
      "pergunta se começa-se",
      "hoje no endereço economia/us-50-fim.html>.",
    ].join("\n"),
  );
  // Sem o modo, o comportamento do INEP continua o mesmo.
  assert.equal(joinHyphenated("pronto-\nsocorro"), "pronto-socorro\n");
});

test("Cesgranrio: seção sem número e texto-base sem citação por faixa", async () => {
  const { splitQuestions } = await import("../scripts/import-encceja.mjs");
  const pages = [
    {
      page: 4,
      text: [
        "LÍNGUA FICTÍCIA",
        "Título do texto",
        "Primeiro parágrafo.",
        "1",
        "Enunciado um",
        "(A) a",
        "(B) b",
        "",
        "Texto de apoio da 3.",
        "2",
        "Enunciado dois",
        "(A) c",
        "(B) d",
        "O",
        "3",
        "Enunciado três",
        "(A) e",
        "(B) f",
      ].join("\n"),
    },
  ];
  const raws = splitQuestions(pages, /^(\d{1,2})$/, {
    ignorar: [/^O$/],
    sequencial: true,
    secao: /^LÍNGUA FICTÍCIA$/,
    textoBase: /questão (\d+)/i,
    ultimaLetra: "(B)",
    faixasTextoBase: [{ de: 1, ate: 2 }],
  });
  assert.deepEqual(
    raws.map((q) => q.number),
    [1, 2, 3],
  );
  assert.deepEqual(raws[1].lines.slice(0, 3), [
    "Título do texto",
    "Primeiro parágrafo.",
    "",
  ]);
  // Bloco depois da questão 1 sem citação nem faixa volta para a própria 1.
  assert.ok(raws[0].lines.includes("Texto de apoio da 3."));
  assert.ok(!raws[2].lines.includes("O"));
});

test("recuo marca parágrafo e a coluna sem recuo continua a anterior", async () => {
  const { bboxLines } = await import("../scripts/import-encceja.mjs");
  const word = (x, y, t) =>
    `<word xMin="${x}" yMin="${y}" xMax="${x + 20}" yMax="${y + 8}">${t}</word>`;
  const xml = (rows) =>
    `<block>${rows.map(([x, y, t]) => `<line>${word(x, y, t)}</line>`).join("")}</block>`;
  const col = { x: 0, y: 0, w: 300, h: 800, recuo: 8 };
  const a = bboxLines(
    xml([
      [68, 100, "Abre"],
      [48, 112, "segue"],
      [68, 124, "Novo"],
    ]),
    col,
  );
  assert.deepEqual(
    a.map((l) => l.breakBefore),
    [false, false, true],
  );
  assert.equal(a.continua, false);
  const b = bboxLines(
    xml([
      [48, 100, "continua"],
      [68, 112, "Outro"],
    ]),
    col,
  );
  assert.equal(b.continua, true);
  assert.equal(b[1].breakBefore, true);
});

test("vaoParagrafo fixa o limiar de parágrafo da faixa", async () => {
  const { bboxLines } = await import("../scripts/import-encceja.mjs");
  const line = (y, t) =>
    `<line><word xMin="50" yMin="${y}" xMax="250" yMax="${y + 8.8}">${t}</word></line>`;
  // Entrelinha de 3,2 dentro do bloco e 6,05 entre blocos (UEL 2027, p. 21):
  // o limiar calculado (1,6 × 3,2 + 1 = 6,12) deixaria os dois juntos.
  const xml =
    `<block>${[0, 12, 24, 36].map((y) => line(100 + y, "a")).join("")}</block>` +
    `<block>${[0, 12].map((y) => line(150.85 + y, "b")).join("")}</block>`;
  const box = { x: 0, y: 0, w: 300, h: 800 };
  const breaks = (b) => bboxLines(xml, b).map((l) => l.breakBefore);
  assert.deepEqual(breaks(box), [false, false, false, false, false, false]);
  assert.deepEqual(breaks({ ...box, vaoParagrafo: 5 }), [
    false,
    false,
    false,
    false,
    true,
    false,
  ]);
});

test("hífen entre algarismos no fim da linha é do texto", async () => {
  const { joinHyphenated } = await import("../scripts/import-encceja.mjs");
  assert.equal(
    joinHyphenated("Napoleão III (1808-\n1873), que", "repete-hifen"),
    "Napoleão III (1808-1873),\nque",
  );
});

test("recuo: pedaços de linha justificada na mesma altura viram uma linha", async () => {
  const { bboxLines } = await import("../scripts/import-encceja.mjs");
  const word = (x, y, t) =>
    `<word xMin="${x}" yMin="${y}" xMax="${x + 20}" yMax="${y + 8}">${t}</word>`;
  const xml = `<block><line>${word(48, 100, "can")}</line></block><block><line>${word(160, 100, "long-term,")}</line></block><block><line>${word(48, 112, "economic")}</line></block>`;
  const out = bboxLines(xml, { x: 0, y: 0, w: 300, h: 800, recuo: 8 });
  assert.deepEqual(
    out.map((l) => [l.key, l.breakBefore]),
    [
      ["can long-term,", false],
      ["economic", false],
    ],
  );
});

test("recuo: tabulação antes da primeira linha não vira margem da linha", async () => {
  const { bboxLines } = await import("../scripts/import-encceja.mjs");
  const word = (x, y, t, w = 20) =>
    `<word xMin="${x}" yMin="${y}" xMax="${x + w}" yMax="${y + 8}">${t}</word>`;
  // Caixa 2025: "\t\t" em x 312–335, texto do parágrafo recuado em 348 e
  // linhas seguintes em 329.
  const xml = `<block><line>${word(312, 100, "\t\t", 23)}</line></block><block><line>${word(348, 100, "Access")}</line><line>${word(329, 112, "personal")}</line><line>${word(348, 124, "This")}</line></block>`;
  const out = bboxLines(xml, { x: 322, y: 0, w: 273, h: 800, recuo: 10 });
  assert.deepEqual(
    out.map((l) => [l.key, l.breakBefore]),
    [
      ["Access", false],
      ["personal", false],
      ["This", true],
    ],
  );
});

test("recuo: segunda linha de alternativa não abre parágrafo", async () => {
  const { bboxLines } = await import("../scripts/import-encceja.mjs");
  const word = (x, y, t, w = 20) =>
    `<word xMin="${x}" yMin="${y}" xMax="${x + w}" yMax="${y + 8}">${t}</word>`;
  // CNU 2024: citação recuada em 40, alternativa em 28 com o texto e as
  // linhas seguintes em 45.
  const xml = `<block><line>${word(40, 100, "Citação")}</line><line>${word(28, 112, "continua")}</line><line>${word(28, 124, "(A)")}${word(45, 124, "uma")}</line><line>${word(45, 136, "vez")}</line><line>${word(45, 148, "fim")}</line></block>`;
  const out = bboxLines(xml, { x: 0, y: 0, w: 298, h: 800, recuo: 10 });
  assert.deepEqual(
    out.map((l) => [l.key, l.breakBefore]),
    [
      ["Citação", false],
      ["continua", false],
      ["(A) uma", false],
      ["vez", false],
      ["fim", false],
    ],
  );
});

test("parágrafo entre colunas: até dois trechos contíguos da página", async () => {
  const { containsRun, containsRuns } =
    await import("../scripts/import-encceja.mjs");
  const page = "coluna B começa aqui\n...\nfim da coluna A, primeiro";
  const part = "fim da coluna A, primeiro coluna B começa aqui";
  assert.equal(containsRun(page, part), false);
  assert.equal(containsRuns(page, part), true);
  assert.equal(containsRuns(page, "fim da coluna A, inventado"), false);
});

test("faixa com continua: false não emenda na faixa anterior", async () => {
  const { splitQuestions } = await import("../scripts/import-encceja.mjs");
  const pages = [
    { page: 8, text: "1. Enunciado\na) x\nb) y\n\n", continua: false },
    {
      page: 9,
      text: "Texto 6\nTexto da questão 2.\n2. Outra\na) z\nb) w",
      continua: false,
    },
  ];
  const raws = splitQuestions(pages, /^(\d{1,2})\.? /, {
    textoBase: /questão (\d+)/i,
    ultimaLetra: "b)",
  });
  assert.ok(!raws[0].lines.includes("Texto 6"));
  assert.equal(raws[1].lines[0], "Texto 6");
});

test("Udesc: gabarito com número repetido na linha vai para a variante", async () => {
  const { parseGabaritoColunas } =
    await import("../scripts/import-encceja.mjs");
  const text = " 29  E    29  B    37  D\n  12  Anulada\n";
  assert.deepEqual(parseGabaritoColunas(text, "es"), {
    29: "E",
    "29-es": "B",
    37: "D",
    12: null,
  });
  // Sem variante, o comportamento antigo continua (UPE).
  assert.deepEqual(parseGabaritoColunas(" 7 D  29 NULA\n"), {
    7: "D",
    29: null,
  });
});

test("crédito: algarismo romano com ponto abre proposição, não crédito", async () => {
  const { toParagraphs } = await import("../scripts/import-encceja.mjs");
  const out = toParagraphs([
    "I. Primeira proposição.",
    "",
    "II. Segunda proposição.",
    "SILVA, A. Livro inventado. Cidade: Editora, 2020.",
    "",
    "Assinale a alternativa correta.",
  ]);
  assert.deepEqual(
    out.map((p) => p.kind),
    ["text", "text", "credit", "text"],
  );
});

test("forDisplay: rodapé com * não vira lista; URL partida volta a ser uma", async () => {
  const { forDisplay } = await import("../scripts/import-encceja.mjs");
  assert.equal(
    forDisplay("Texto.\n\n* Letra de canção gravada.\n\n1. Item numerado"),
    "Texto.\n\n\\* Letra de canção gravada.\n\n1\\. Item numerado",
  );
  assert.equal(
    forDisplay(
      "Disponível em: https://open.spotify.com/track/4LbdXoYaFwlxa0x7oh 45i?si=EOQmu0c-RLOOL3YME_3wug, Acesso",
    ),
    "Disponível em: https://open.spotify.com/track/4LbdXoYaFwlxa0x7oh45i?si=EOQmu0c-RLOOL3YME_3wug, Acesso",
  );
  // Palavra comum depois de URL não é colada.
  assert.equal(
    forDisplay("Ver https://x.org/a e depois"),
    "Ver https://x.org/a e depois",
  );
});

test("grade do Cebraspe A–E: casas 0/0 de preenchimento não viram questão", async () => {
  const { parseGabaritoGrid } = await import("../scripts/import-encceja.mjs");
  const text = [
    "Questão   1   2   3   0   0",
    "Gabarito  D   X   B   0   0",
    "          0   0   0   0   0",
    "          0   0   0   0   0",
  ].join("\n");
  assert.deepEqual(parseGabaritoGrid(text), { 1: "D", 2: null, 3: "B" });
});

test("blocoInicio fecha a questão e abre texto-base com a própria linha", async () => {
  const { splitQuestions } = await import("../scripts/import-encceja.mjs");
  const pages = [
    {
      page: 1,
      text: [
        "Questão 1",
        "Enunciado um",
        "A a",
        "B b",
        "Poema",
        "verso um",
        "Questão 2",
        "Enunciado dois",
        "A c",
        "B d",
      ].join("\n"),
    },
  ];
  const raws = splitQuestions(pages, /^Questão (\d+)$/, {
    textoBase: /questão (\d+)/i,
    ultimaLetra: "B",
    faixasTextoBase: [{ de: 2, ate: 2 }],
    blocoInicio: [/^Poema$/],
  });
  assert.deepEqual(raws[0].lines, ["Enunciado um", "A a", "B b"]);
  assert.deepEqual(raws[1].lines.slice(0, 2), ["Poema", "verso um"]);
});

test("recuoAbsoluto: parágrafo de uma linha seguido de outro recuado", async () => {
  const { bboxLines } = await import("../scripts/import-encceja.mjs");
  const word = (x, y, t) =>
    `<word xMin="${x}" yMin="${y}" xMax="${x + 20}" yMax="${y + 8}">${t}</word>`;
  const xml = [
    [68, 100, "— Oh!"],
    [68, 112, "Estremeci"],
    [48, 124, "às pressas."],
  ]
    .map(([x, y, t]) => `<block><line>${word(x, y, t)}</line></block>`)
    .join("");
  const box = { x: 0, y: 0, w: 300, h: 800, recuo: 8 };
  assert.deepEqual(
    bboxLines(xml, box).map((l) => l.breakBefore),
    [false, false, false],
  );
  assert.deepEqual(
    bboxLines(xml, { ...box, recuoAbsoluto: true }).map((l) => l.breakBefore),
    [false, true, false],
  );
});

test("descartarBlocos: justificativas do gabarito preliminar saem, mesmo entre colunas", () => {
  const descartarBlocos = [
    { inicio: /^\|\|JUSTIFICATIVAS\|\|$/, ultimo: /^\|\|B\|\|/, fim: /\*\/$/ },
  ];
  const pages = [
    {
      page: 1,
      text: "QUESTÃO 1\nEnunciado um\nA a\nB b\n||JUSTIFICATIVAS||\n||A|| - Correta. Fim.*/\n||B|| - Incorreta, por",
    },
    {
      page: 1,
      text: "motivo qualquer. */\nQUESTÃO 2\nEnunciado dois\nA c\nB d",
    },
  ];
  const raws = splitQuestions(pages, /^QUESTÃO (\d+)$/, { descartarBlocos });
  assert.deepEqual(raws[0].lines, ["Enunciado um", "A a", "B b"]);
  assert.deepEqual(raws[1].lines, ["Enunciado dois", "A c", "B d"]);
  assert.throws(
    () =>
      splitQuestions(
        [
          {
            page: 2,
            text: "QUESTÃO 1\n||JUSTIFICATIVAS||\n||A|| x\nQUESTÃO 2",
          },
        ],
        /^QUESTÃO (\d+)$/,
        { descartarBlocos },
      ),
    /QUESTÃO 2/,
  );
});

test("descartarBlocos com ateCabecalho: o cabeçalho seguinte fecha o trecho", () => {
  const descartarBlocos = [
    {
      inicio: /^JUSTIFICATIVAS$/,
      ultimo: /^B - /,
      fim: /^$/,
      ateCabecalho: true,
    },
  ];
  const pages = [
    {
      page: 1,
      text: "Questão 1\nEnunciado um\nA a\nB b\nJUSTIFICATIVAS\nA - ERRADO. x\nB - CERTO. y\nfim de B\nQuestão 2\nEnunciado dois\nA c\nB d\nJUSTIFICATIVAS\nA - CERTO.\nB - ERRADO.\n\nQuestão 3\nEnunciado três",
    },
  ];
  const raws = splitQuestions(pages, /^Questão (\d+)$/, { descartarBlocos });
  assert.deepEqual(
    raws.map((r) => r.number),
    [1, 2, 3],
  );
  assert.deepEqual(raws[0].lines, ["Enunciado um", "A a", "B b"]);
  assert.deepEqual(raws[1].lines, ["Enunciado dois", "A c", "B d"]);
  // Sem a linha `ultimo`, o cabeçalho ainda interrompe a importação.
  assert.throws(
    () =>
      splitQuestions(
        [{ page: 2, text: "Questão 1\nJUSTIFICATIVAS\nA - x\nQuestão 2" }],
        /^Questão (\d+)$/,
        { descartarBlocos },
      ),
    /Questão 2/,
  );
});

test("juntarComAnterior: tira a quebra de parágrafo antes da linha listada", () => {
  const raw = {
    number: 9,
    page: 1,
    lines: [
      "Texto de apoio.",
      "",
      "No trecho “x”",
      "",
      "(segundo parágrafo), conclui-se que",
      "o pronome se refere a",
      "A um.",
      "B dois.",
      "C três.",
      "D quatro.",
    ],
  };
  const build = (juntarComAnterior) =>
    buildQuestion(raw, {
      config: { ...config, questions: { 9: { juntarComAnterior } } },
      answers: { 9: "A" },
      retrievedAt: "t",
    });
  const q = build([lineHash("(segundo parágrafo), conclui-se que")]);
  assert.equal(q.context, "Texto de apoio.");
  assert.equal(
    q.alternativesIntroduction,
    "No trecho “x” (segundo parágrafo), conclui-se que o pronome se refere a",
  );
  assert.throws(
    () => build([lineHash("linha que não existe")]),
    /juntarComAnterior/,
  );
});

test("itensRomanos: I, II e III sem ponto viram linhas próprias; o I solto se junta ao texto", () => {
  const raw = {
    number: 9,
    page: 1,
    lines: [
      "Julgue os itens a seguir.",
      "",
      "I",
      "",
      "O primeiro item",
      "continua aqui.",
      "II O segundo item.",
      "III O terceiro item.",
      "",
      "Assinale a opção correta.",
      "A um.",
      "B dois.",
      "C três.",
      "D quatro.",
    ],
  };
  const build = (itensRomanos) =>
    buildQuestion(raw, {
      config: { ...config, itensRomanos, questions: {} },
      answers: { 9: "A" },
      retrievedAt: "t",
    });
  assert.equal(
    build(true).context,
    "Julgue os itens a seguir.\n\nI O primeiro item continua aqui.  \nII O segundo item.  \nIII O terceiro item.",
  );
  assert.equal(
    build(false).context,
    "Julgue os itens a seguir.\n\nI\n\nO primeiro item continua aqui. II O segundo item. III O terceiro item.",
  );
});

test("travessão: aparte no meio da frase não vira item; lista depois de ':' vira", async () => {
  const { joinProse, forDisplay } =
    await import("../scripts/import-encceja.mjs");
  assert.equal(
    joinProse(["O homem, sem pressa", "– disse o narrador –, seguiu."]),
    "O homem, sem pressa – disse o narrador –, seguiu.",
  );
  assert.equal(
    joinProse(["Itens:", "– primeiro;", "– segundo."]),
    "Itens:  \n– primeiro;  \n– segundo.",
  );
  assert.equal(
    forDisplay("protocolo TCP/ IP e e/ ou"),
    "protocolo TCP/IP e e/ou",
  );
});
