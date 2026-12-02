import test from "node:test";
import assert from "node:assert/strict";
import {
  letterOf,
  inSum,
  gabaritoTranscrito,
  splitQuestions,
} from "../scripts/import-encceja.mjs";
import { answerKey } from "../src/answerKey.js";

test("somatória: marcador numérico, soma e proposições certas", () => {
  assert.equal(letterOf("08)"), "08");
  assert.equal(letterOf("(A)"), "A");
  assert.equal(inSum("08", "27"), true);
  assert.equal(inSum("04", "27"), false);
  assert.equal(inSum("01", null), false);
});

test("gabarito transcrito confere a soma com as proposições", () => {
  const a = gabaritoTranscrito({
    respostas: { 1: ["27", "01-02-08-16"], "11-en": null },
  });
  assert.equal(a[1], "27");
  assert.equal(a["11-en"], null);
  assert.throws(
    () => gabaritoTranscrito({ respostas: { 2: ["07", "01-02"] } }),
    /não soma/,
  );
});

test("variantes em ordem (UEM): 11-14 em três línguas, depois volta à prova comum", () => {
  const text = [
    "Questão 10 ——",
    "01) a",
    "Leia o texto a seguir para responder as questões de 11 a 14.",
    "Questão 11 ——",
    "01) es",
    "Leia o texto a seguir para responder as questões de 11 a 14.",
    "Questão 11 ——",
    "01) fr",
    "Questão 15 ——",
    "01) b",
  ].join("\n");
  const qs = splitQuestions([{ page: 1, text }], /^Questão (\d{2}) —+$/, {
    variantesEmOrdem: {
      inicio: /^Leia o texto a seguir para responder as questões de 11 a 14\.$/,
      de: 11,
      ate: 14,
      variantes: ["es", "fr"],
    },
  });
  assert.deepEqual(
    qs.map((q) => q.key ?? q.number),
    [10, "11-es", "11-fr", 15],
  );
});

test("answerKey: somatória mostra a soma e as proposições", () => {
  const q = {
    format: "somatoria",
    answer: { letter: "27", annulled: false },
    alternatives: ["01", "02", "04", "08", "16"].map((l) => ({
      letter: l,
      isCorrect: l !== "04",
    })),
  };
  assert.equal(answerKey(q), "Soma 27: 01 + 02 + 08 + 16");
  assert.equal(answerKey({ answer: { annulled: true } }), "Anulada");
  assert.equal(
    answerKey({ alternatives: [{ letter: "C", isCorrect: true }] }),
    "C",
  );
});

test("gabarito transcrito aceita letra definitiva (UEG)", () => {
  const a = gabaritoTranscrito({ respostas: { 22: "D", 14: null } });
  assert.equal(a[22], "D");
  assert.equal(a[14], null);
  assert.throws(
    () => gabaritoTranscrito({ respostas: { 1: "F" } }),
    /inválida/,
  );
});

test("seção com opção de língua volta à prova comum depois de `ate` (UEG)", () => {
  const text = [
    "Questões de 1 a 2 (Opção Espanhol)",
    "Questão 1",
    "a) es",
    "Questão 2",
    "a) es",
    "Questões de 1 a 2 (Opção Inglês)",
    "Questão 1",
    "a) en",
    "Questão 2",
    "a) en",
    "Questão 3",
    "a) comum",
  ].join("\n");
  const qs = splitQuestions([{ page: 1, text }], /^Questão (\d{1,2})$/, {
    sequencial: true,
    secao:
      /^Questões de (\d+) a (?<ate>\d+) \(Opção (?<variante>Espanhol|Inglês)\)$/,
    variantes: { Espanhol: "es", Inglês: "en" },
  });
  assert.deepEqual(
    qs.map((q) => q.key ?? q.number),
    ["1-es", "2-es", "1-en", "2-en", 3],
  );
});
