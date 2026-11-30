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
  alternatives: [],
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
    () => pickSource({ source: "fuvest", items: [] }),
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
