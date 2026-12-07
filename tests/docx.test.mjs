import test from "node:test";
import assert from "node:assert/strict";
import { blocks, plain } from "../src/docxExport.js";

test("docx: markdown vira blocos sem mudar palavras", () => {
  assert.deepEqual(
    blocks("Texto **forte** e _ênfase_.\n\n![](/media/x.png)\n\nFim."),
    [
      { text: "Texto forte e ênfase." },
      { image: "/media/x.png" },
      { text: "Fim." },
    ],
  );
  assert.deepEqual(blocks("| a | b |\n|---|---|\n| 1 | 2 |"), [
    { text: "a   b\n1   2" },
  ]);
  assert.equal(plain("verso um  \nverso dois"), "verso um\nverso dois");
});

test("docx: imagem de erro da ENEM API fica de fora", () => {
  assert.deepEqual(
    blocks("Antes.\n\n![](https://enem.dev/broken-image.svg)\n\nDepois."),
    [{ text: "Antes." }, { text: "Depois." }],
  );
});
