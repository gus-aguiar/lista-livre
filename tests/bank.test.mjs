import test from "node:test";
import assert from "node:assert/strict";
import { buildBank, pickSource } from "../scripts/build-bank.mjs";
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
