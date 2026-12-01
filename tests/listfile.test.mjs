import test from "node:test";
import assert from "node:assert/strict";
import { toFile, fromFile, fileName, FORMAT } from "../src/listFile.js";

test("exportar e importar lista preserva cabeçalho e ordem", () => {
  const list = {
    id: "x",
    title: "Prova bimestral",
    teacher: "Ana",
    school: "EE Centro",
    className: "3º A",
    instructions: "Leia com atenção.",
    questionIds: ["enem-2023-1", "encceja-2022-em-ciencias-humanas-32"],
  };
  const back = fromFile(toFile(list));
  assert.deepEqual(back, {
    questionIds: list.questionIds,
    title: list.title,
    teacher: "Ana",
    school: "EE Centro",
    className: "3º A",
    instructions: "Leia com atenção.",
  });
  assert.equal(JSON.parse(toFile(list)).format, FORMAT);
  assert.equal(
    fileName({ title: "Prova Bimestral — Física!" }),
    "prova-bimestral-fisica.lista-livre.json",
  );
});

test("importar recusa arquivo que não é lista e remove repetidas", () => {
  assert.throws(() => fromFile("{}"), /não é uma lista/);
  assert.throws(() => fromFile("não é json"), /não é uma lista/);
  const l = fromFile(
    JSON.stringify({ format: FORMAT, title: "", questionIds: ["a", "a", 3] }),
  );
  assert.deepEqual(l.questionIds, ["a", "3"]);
  assert.equal(l.title, "Lista importada");
});
