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
