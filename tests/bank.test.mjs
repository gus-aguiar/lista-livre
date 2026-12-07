import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBank,
  pickSource,
  incompleteReason,
} from "../scripts/build-bank.mjs";
import { createStore } from "../server/store.mjs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const enc = (n, status = "revisado") => ({
  id: `encceja-x-${n}`,
  year: 2022,
  index: n,
  discipline: "ciencias-humanas",
  status,
  source: "inep-encceja",
  exam: { nome: "ENCCEJA" },
  rights: { attribution: `INEP. ENCCEJA 2022, questão ${n}.` },
  alternatives: [{ letter: "A", text: "a", isCorrect: true }],
});

test("acervo marca a origem do ENEM e só aceita itens revisados de fonte permitida", () => {
  const bank = buildBank(
    [{ id: "enem-1", year: 2023, index: 1, alternatives: [] }],
    [{ source: "inep-encceja", items: [enc(1), enc(2, "requer-figura")] }],
  );
  assert.deepEqual(
    bank.map((q) => [q.id, q.source]),
    [
      ["enem-1", "enem-dev"],
      ["encceja-x-1", "inep-encceja"],
    ],
  );
  assert.match(bank[0].rights.attribution, /INEP\. ENEM 2023, questão 1/);
  assert.throws(
    () => pickSource({ source: "cebraspe", items: [] }),
    /não autorizada/,
  );
  assert.throws(
    () =>
      pickSource({
        source: "inep-encceja",
        items: [{ ...enc(3), rights: {} }],
      }),
    /atribuição/,
  );
  assert.throws(
    () => buildBank([enc(1)], [{ source: "inep-encceja", items: [enc(1)] }]),
    /repetido/,
  );
});

test("questão sem gabarito não entra no acervo", () => {
  const noKey = {
    ...enc(9),
    alternatives: [{ letter: "A", isCorrect: false }],
  };
  assert.throws(
    () => pickSource({ source: "inep-encceja", items: [noKey] }),
    /sem gabarito/,
  );
  const annulled = { ...noKey, answer: { annulled: true } };
  assert.equal(
    pickSource({ source: "inep-encceja", items: [annulled] }).length,
    1,
  );
});

test("store filtra por fonte e conta questões por fonte", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "lista-bank-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dataPath = join(dir, "bank.json");
  writeFileSync(
    dataPath,
    JSON.stringify(
      buildBank(
        [{ id: "enem-1", year: 2022, index: 1, alternatives: [] }],
        [{ source: "inep-encceja", items: [enc(1), enc(2)] }],
      ),
    ),
  );
  const store = createStore({ dbPath: ":memory:", dataPath });
  t.after(() => store.close());
  assert.equal(store.questions({ source: "inep-encceja" }).total, 2);
  assert.equal(store.questions({ source: "enem-dev" }).total, 1);
  assert.deepEqual(store.stats().sources, [
    { id: "inep-encceja", total: 2 },
    { id: "enem-dev", total: 1 },
  ]);
});

test("Formação Geral repetida entre cursos entra uma vez", async () => {
  const { dedupeByText } = await import("../scripts/build-bank.mjs");
  const q = (id, h) => ({
    id,
    source: "inep-enade",
    year: 2025,
    provenance: { textSha256: h },
  });
  assert.deepEqual(
    dedupeByText([q("adm-1", "x"), q("dir-1", "x"), q("dir-16", "y")]).map(
      (i) => i.id,
    ),
    ["adm-1", "dir-16"],
  );
});

const restrita = (id) => ({
  id,
  year: 2024,
  index: 1,
  source: "fuvest",
  status: "terceiros",
  rights: { restricted: true, attribution: "Fuvest, 2024, questão 1." },
  alternatives: [{ letter: "A", text: "a", isCorrect: true }],
});

test("fonte restrita exige marca e só indexa se habilitada", (t) => {
  assert.throws(
    () =>
      pickSource({
        source: "fuvest",
        items: [{ ...restrita("f-1"), rights: { attribution: "x" } }],
      }),
    /sem marca/,
  );
  const dir = mkdtempSync(join(tmpdir(), "lista-restrita-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dataPath = join(dir, "bank.json");
  writeFileSync(
    dataPath,
    JSON.stringify(
      buildBank(
        [{ id: "enem-1", year: 2022, index: 1, alternatives: [] }],
        [{ source: "fuvest", items: [restrita("fuvest-2024-1")] }],
      ),
    ),
  );
  const off = createStore({ dbPath: ":memory:", dataPath });
  t.after(() => off.close());
  assert.equal(off.question("fuvest-2024-1"), null);
  assert.equal(off.stats().total, 1);
  const on = createStore({
    dbPath: ":memory:",
    dataPath,
    enabledRestricted: ["fuvest"],
  });
  t.after(() => on.close());
  assert.equal(on.question("fuvest-2024-1").source, "fuvest");
  assert.equal(on.stats().total, 2);
});

test("H4: imagem do ENEM baixada vira /media/enem; ausente continua remota", async () => {
  const { localizeImages } = await import("../scripts/build-bank.mjs");
  const { localName } = await import("../scripts/import-enem-images.mjs");
  const a = "https://enem.dev/2023/questions/1/a.png";
  const b = "https://enem.dev/2023/questions/1/b.png";
  const q = localizeImages(
    {
      context: `Veja ![](${a}) e ![](${b})`,
      files: [a],
      alternatives: [{ letter: "A", file: b }],
    },
    (name) => name === localName(a),
  );
  assert.equal(q.context, `Veja ![](/media/enem/${localName(a)}) e ![](${b})`);
  assert.deepEqual(q.files, [`/media/enem/${localName(a)}`]);
  assert.equal(q.alternatives[0].file, b);
});

test("figura quebrada da ENEM API vira recorte do caderno oficial; sem o arquivo, fica como veio", async () => {
  const { fixFigures } = await import("../scripts/build-bank.mjs");
  const broken = "![](https://enem.dev/broken-image.svg)";
  const q = {
    id: "enem-x-1-pt",
    context: `Fórmula ${broken}, na figura.\n\n${broken}\n\nFonte.`,
    qualityWarnings: [
      "A fonte sinaliza imagem indisponível. Confira o caderno original.",
      "Outro aviso.",
    ],
    rights: { attribution: "INEP. ENEM X, questão 1." },
  };
  const fixes = {
    "enem-x-1-pt": {
      caderno: { nome: "Caderno Sintético" },
      figuras: [{ texto: "H₂O" }, { recorte: { page: 1 } }],
    },
  };
  const fixed = fixFigures(q, fixes, (name) => name === "enem-x-1-pt-2.png");
  assert.equal(
    fixed.context,
    "Fórmula H₂O, na figura.\n\n![](/media/enem/enem-x-1-pt-2.png)\n\nFonte.",
  );
  assert.deepEqual(fixed.qualityWarnings, ["Outro aviso."]);
  assert.match(
    fixed.rights.attribution,
    /Figura do caderno oficial \(Caderno Sintético\)/,
  );
  // Recorte ainda não gerado, ou número de marcadores diferente: não mexe.
  assert.equal(
    fixFigures(q, fixes, () => false),
    q,
  );
  assert.equal(
    fixFigures({ ...q, context: broken }, fixes, () => true).context,
    broken,
  );
  assert.equal(
    fixFigures({ ...q, id: "outra" }, fixes, () => true).id,
    "outra",
  );
});

test("texto-base ausente na ENEM API vem do caderno oficial e a questão deixa de ser incompleta", async () => {
  const { fillContext, incompleteReason } =
    await import("../scripts/build-bank.mjs");
  const q = {
    id: "enem-x-2-pt",
    source: "enem-dev",
    context: "",
    alternativesIntroduction: "Qual é o número de andares?",
    alternatives: [{ letter: "A", text: "40" }],
    rights: { attribution: "INEP. ENEM X, questão 2." },
  };
  const fixes = {
    "enem-x-2-pt": {
      caderno: { nome: "Caderno Sintético" },
      pagina: 7,
      context: "Um prédio sintético.\n\n{{figura 1}}\n\nFim.",
      figuras: [{ recorte: { page: 7 } }],
    },
  };
  assert.match(incompleteReason(q), /texto-base ausente/);
  const filled = fillContext(q, fixes, (n) => n === "enem-x-2-pt-1.png");
  assert.equal(
    filled.context,
    "Um prédio sintético.\n\n![](/media/enem/enem-x-2-pt-1.png)\n\nFim.",
  );
  assert.match(
    filled.rights.attribution,
    /Texto-base do caderno oficial \(Caderno Sintético, p\. 7\)/,
  );
  assert.equal(incompleteReason(filled), null);
  // Sem o recorte no disco, ou se a fonte já trouxe o texto: não mexe.
  assert.equal(
    fillContext(q, fixes, () => false),
    q,
  );
  const own = { ...q, context: "Texto da fonte." };
  assert.equal(
    fillContext(own, fixes, () => true),
    own,
  );
});

test("scripts/enem/textos-*.json: caderno com sha256, página e figuras que batem com o texto", async () => {
  const { loadFigures } = await import("../scripts/import-enem-figuras.mjs");
  const { questoes } = await loadFigures();
  const texts = Object.entries(questoes).filter(([, q]) => q.context);
  assert.ok(texts.length > 0);
  for (const [id, q] of texts) {
    assert.match(id, /^enem-\d{4}-\d+-(pt|ingles|espanhol)$/, id);
    assert.match(q.caderno.url, /^https:\/\/download\.inep\.gov\.br\//, id);
    assert.match(q.caderno.sha256, /^[0-9a-f]{64}$/, id);
    assert.ok(Number.isInteger(q.pagina) && q.pagina > 0, id);
    assert.equal(q.context, q.context.trim(), id);
    assert.ok(q.context.length > 40, id);
    const used = [...q.context.matchAll(/\{\{figura (\d+)\}\}/g)].map((m) =>
      Number(m[1]),
    );
    assert.deepEqual(
      used.sort((a, b) => a - b),
      (q.figuras || []).map((f, k) => k + 1),
      id,
    );
    for (const f of q.figuras || [])
      for (const k of ["page", "x", "y", "w", "h"])
        assert.ok(f.recorte[k] > 0, `${id} recorte.${k}`);
  }
});

test("nível derivado da prova e stats que seguem os filtros", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "lista-nivel-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dataPath = join(dir, "bank.json");
  const ef = {
    ...enc(1),
    exam: { nome: "ENCCEJA", nivel: "ensino-fundamental" },
    discipline: "matematica",
  };
  const em = { ...enc(2), exam: { nome: "ENCCEJA", nivel: "ensino-medio" } };
  const bank = buildBank(
    [
      {
        id: "enem-1",
        year: 2022,
        index: 1,
        discipline: "linguagens",
        alternatives: [],
      },
    ],
    [{ source: "inep-encceja", items: [ef, em] }],
  );
  assert.deepEqual(
    bank.map((q) => [q.id, q.level]),
    [
      ["enem-1", "medio"],
      ["encceja-x-1", "fundamental"],
      ["encceja-x-2", "medio"],
    ],
  );
  writeFileSync(dataPath, JSON.stringify(bank));
  const store = createStore({ dbPath: ":memory:", dataPath });
  t.after(() => store.close());
  assert.equal(store.questions({ level: "fundamental" }).total, 1);
  const st = store.stats({ level: "medio" });
  assert.deepEqual(st.sources, [
    { id: "enem-dev", total: 1 },
    { id: "inep-encceja", total: 1 },
  ]);
  assert.deepEqual(st.disciplines, ["ciencias-humanas", "linguagens"]);
});

test("questão sem o texto-base é marcada como incompleta e não é indexada", () => {
  const q = (extra) => ({
    source: "enem-dev",
    context: "",
    alternativesIntroduction: "",
    files: [],
    alternatives: [],
    ...extra,
  });
  // ENEM: só a pergunta final, sem texto-base nem figura.
  assert.match(
    incompleteReason(
      q({
        alternativesIntroduction: "Qual é o número de andares desse edifício?",
      }),
    ),
    /ENEM API/,
  );
  // Enunciado inteiro guardado em alternativesIntroduction é legítimo.
  assert.equal(
    incompleteReason(q({ alternativesIntroduction: "x".repeat(400) })),
    null,
  );
  // Questão que é uma imagem é legítima.
  assert.equal(
    incompleteReason(
      q({ alternativesIntroduction: "Questão 5", files: ["/media/a.png"] }),
    ),
    null,
  );
  // Texto rotulado citado mas ausente; presente no item, tudo certo.
  const cited = {
    source: "cebraspe-x",
    alternativesIntroduction: "No texto CG1A1-I, a palavra “x” significa",
  };
  assert.match(incompleteReason(q(cited)), /CG1A1-I/);
  assert.equal(
    incompleteReason(q({ ...cited, context: "Texto CG1A1-I\n\nEra uma vez." })),
    null,
  );
  // Item certo/errado autossuficiente fica como está.
  assert.equal(
    incompleteReason(
      q({
        source: "cebraspe-x",
        format: "certo-errado",
        alternativesIntroduction:
          "Tabelas na primeira forma normal exigem atributos atômicos.",
      }),
    ),
    null,
  );
  const dir = mkdtempSync(join(tmpdir(), "lista-livre-incompleta-"));
  try {
    const bank = buildBank(
      [
        {
          id: "enem-ok",
          year: 2023,
          index: 1,
          context: "Texto-base.",
          alternativesIntroduction: "Pergunta?",
          alternatives: [],
        },
        {
          id: "enem-solta",
          year: 2016,
          index: 2,
          alternativesIntroduction: "O filtro descartado é o",
          alternatives: [],
        },
      ],
      [],
    );
    assert.match(bank.find((x) => x.id === "enem-solta").incomplete, /ENEM/);
    const dataPath = join(dir, "bank.json");
    writeFileSync(dataPath, JSON.stringify(bank));
    const store = createStore({ dbPath: join(dir, "t.sqlite"), dataPath });
    assert.equal(store.questions({}).total, 1);
    assert.equal(store.question("enem-solta"), null);
    store.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("filtro figura=1 traz só questões com figura; imagem de erro da fonte não conta", () => {
  const dir = mkdtempSync(join(tmpdir(), "lista-livre-figura-"));
  try {
    const q = (id, extra) => ({
      id,
      year: 2023,
      index: 1,
      discipline: "matematica",
      context: "Texto.",
      alternatives: [],
      ...extra,
    });
    const dataPath = join(dir, "bank.json");
    writeFileSync(
      dataPath,
      JSON.stringify([
        q("sem"),
        q("anexo", { files: ["/media/a.png"] }),
        q("no-texto", { context: "Veja ![](/media/b.png)" }),
        q("alternativa", {
          alternatives: [{ letter: "A", file: "/media/c.png" }],
        }),
        q("quebrada", { context: "![](https://enem.dev/broken-image.svg)" }),
      ]),
    );
    const store = createStore({ dbPath: join(dir, "t.sqlite"), dataPath });
    assert.deepEqual(
      store
        .questions({ figura: "1" })
        .items.map((x) => x.id)
        .sort(),
      ["alternativa", "anexo", "no-texto"],
    );
    assert.equal(store.questions({}).total, 5);
    assert.equal(store.question("sem").hasFigure, false);
    store.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("busca por texto põe na frente a área que tem metade ou mais dos achados, sem esconder nada", () => {
  const dir = mkdtempSync(join(tmpdir(), "lista-livre-lead-"));
  try {
    const q = (index, discipline, text) => ({
      id: `enem-2023-${index}`,
      source: "enem-dev",
      year: 2023,
      index,
      discipline,
      context: text,
      alternatives: [],
    });
    const dataPath = join(dir, "bank.json");
    writeFileSync(
      dataPath,
      JSON.stringify([
        q(1, "linguagens", "porcentagem no texto"),
        q(2, "matematica", "porcentagem de aumento"),
        q(3, "matematica", "porcentagem de desconto"),
        q(4, "ciencias-humanas", "revolução industrial"),
        q(5, "ciencias-natureza", "energia e trabalho"),
        q(6, "linguagens", "energia do poema"),
      ]),
    );
    const store = createStore({ dbPath: join(dir, "t.sqlite"), dataPath });
    const found = store.questions({ q: "porcentagem" });
    assert.equal(found.lead, "matematica");
    assert.equal(found.total, 3);
    assert.deepEqual(
      found.items.map((x) => x.index),
      [2, 3, 1],
    );
    // Empate não elege área; sem busca ou com área escolhida, ordem da prova.
    assert.equal(store.questions({ q: "energia" }).lead, undefined);
    assert.equal(store.questions({}).lead, undefined);
    assert.deepEqual(
      store.questions({}).items.map((x) => x.index),
      [1, 2, 3, 4, 5, 6],
    );
    assert.equal(
      store.questions({ q: "porcentagem", discipline: "linguagens" }).lead,
      undefined,
    );
    store.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("área do ENEM segue a faixa de numeração do caderno oficial de cada edição", async () => {
  const { enemArea } = await import("../scripts/build-bank.mjs");
  const areas = (year) => [1, 46, 91, 136].map((n) => enemArea(year, n));
  // 2009: Natureza e Humanas no 1º dia; Linguagens e Matemática no 2º.
  assert.deepEqual(areas(2009), [
    "ciencias-natureza",
    "ciencias-humanas",
    "linguagens",
    "matematica",
  ]);
  // 2010 a 2016: Humanas e Natureza no 1º dia.
  for (const year of [2010, 2016])
    assert.deepEqual(areas(year), [
      "ciencias-humanas",
      "ciencias-natureza",
      "linguagens",
      "matematica",
    ]);
  // 2017 a 2023: Linguagens e Humanas no 1º dia; Natureza e Matemática no 2º.
  for (const year of [2017, 2023])
    assert.deepEqual(areas(year), [
      "linguagens",
      "ciencias-humanas",
      "ciencias-natureza",
      "matematica",
    ]);
  assert.equal(enemArea(2023, 45), "linguagens");
  assert.equal(enemArea(2023, 135), "ciencias-natureza");
  assert.equal(enemArea(2023, 180), "matematica");
  // Edição sem caderno conferido ou número fora de 1 a 180: não opina.
  assert.equal(enemArea(2024, 93), null);
  assert.equal(enemArea(2008, 10), null);
  assert.equal(enemArea(2023, 181), null);
  assert.equal(enemArea(2023, 0), null);
});

test("ENEM com área trocada na ENEM API sai com a área da faixa oficial, sem mexer no texto", () => {
  const q = {
    id: "enem-2023-93-pt",
    year: 2023,
    index: 93,
    discipline: "ciencias-humanas",
    context: "",
    alternativesIntroduction:
      "A geração dessa energia tem como característica:",
    alternatives: [{ letter: "A", text: "a", isCorrect: true }],
    tags: ["ciencias-humanas", "energia"],
  };
  const certa = {
    ...q,
    id: "enem-2023-136-pt",
    index: 136,
    discipline: "matematica",
    tags: ["matematica"],
  };
  const semFaixa = { ...q, id: "enem-2024-93-pt", year: 2024 };
  const [fixed, same, untouched] = buildBank([q, certa, semFaixa], []);
  assert.equal(fixed.discipline, "ciencias-natureza");
  assert.deepEqual(fixed.tags, ["ciencias-natureza", "energia"]);
  assert.equal(fixed.alternativesIntroduction, q.alternativesIntroduction);
  assert.deepEqual(
    fixed.alternatives.map((a) => [a.letter, a.text, a.isCorrect]),
    [["A", "a", true]],
  );
  assert.equal(same.discipline, "matematica");
  assert.deepEqual(same.tags, ["matematica"]);
  assert.equal(untouched.discipline, "ciencias-humanas");
  assert.deepEqual(untouched.tags, ["ciencias-humanas", "energia"]);
});
