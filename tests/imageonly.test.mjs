import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  existsSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  imageOnlyQuestion,
  IMAGE_ONLY_WARNING,
} from "../scripts/import-encceja.mjs";
import { createApp } from "../server/app.mjs";

// O recorte precisa de pdftoppm (poppler) e ghostscript, que o CI não instala:
// sem eles, este teste é pulado (o do /media roda sempre).
const has = (bin) => {
  try {
    execFileSync(bin, ["-v"], { stdio: "ignore" });
    return true;
  } catch {
    try {
      execFileSync(bin, ["--version"], { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  }
};
const tools = has("gs") && has("pdftoppm");

// PDF mínimo de uma página A4 (gerado pelo ghostscript).
function tinyPdf(dir) {
  const file = join(dir, "c.pdf");
  execFileSync("gs", [
    "-q",
    "-dNOPAUSE",
    "-dBATCH",
    "-sDEVICE=pdfwrite",
    "-sPAPERSIZE=a4",
    `-sOutputFile=${file}`,
    "-c",
    "newpath 50 700 moveto 200 0 rlineto stroke showpage",
  ]);
  return file;
}

test(
  "imageOnly: questão em recorte com letras, gabarito e aviso",
  { skip: !tools && "sem gs/pdftoppm" },
  () => {
    const dir = mkdtempSync(join(tmpdir(), "img-"));
    try {
      const file = tinyPdf(dir);
      const config = {
        idPrefix: "t",
        edicao: 2021,
        exame: {
          nome: "T",
          source: "fonte-x",
          kind: "concurso",
          banca: "B",
          restricted: true,
        },
        caderno: { nome: "c", url: "https://x/c.pdf", sha256: "a" },
        gabarito: { url: "https://x/g.pdf", sha256: "b" },
        letters: ["(A)", "(B)", "(C)", "(D)", "(E)"],
        questions: {
          7: { imageOnly: { page: 1, x: 40, y: 100, w: 300, h: 80 } },
        },
      };
      const q = imageOnlyQuestion(
        { number: 7, page: 1, lines: [] },
        { config, answers: { 7: "C" }, retrievedAt: "2026", file, tmp: dir },
      );
      assert.equal(q.status, "revisado");
      assert.equal(q.imageOnly, true);
      assert.deepEqual(q.files, ["/media/restritas/fonte-x/t-7-img1.png"]);
      assert.ok(existsSync(join(dir, "t-7-img1.png")));
      assert.deepEqual(
        q.alternatives.map((a) => `${a.letter}${a.isCorrect ? "*" : ""}`),
        ["A", "B", "C*", "D", "E"],
      );
      assert.equal(q.qualityWarnings[0], IMAGE_ONLY_WARNING);
      assert.match(q.provenance.textSha256, /^[0-9a-f]{64}$/);
      // Somatória: proposições pela soma.
      const s = imageOnlyQuestion(
        { number: 7, page: 1, lines: [] },
        {
          config: {
            ...config,
            formato: "somatoria",
            letters: ["01)", "02)", "04)", "08)", "16)"],
          },
          answers: { 7: "10" },
          retrievedAt: "2026",
          file,
          tmp: dir,
        },
      );
      assert.deepEqual(
        s.alternatives.filter((a) => a.isCorrect).map((a) => a.letter),
        ["02", "08"],
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
);

test("/media/restritas/<fonte> só com a fonte habilitada", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "img-api-"));
  const media = join(dir, "media");
  mkdirSync(join(media, "restritas", "fonte-x"), { recursive: true });
  writeFileSync(join(media, "restritas", "fonte-x", "a.png"), "png");
  const dataPath = join(dir, "q.json");
  writeFileSync(dataPath, "[]");
  const app = createApp({
    dataPath,
    dbPath: join(dir, "app.sqlite"),
    enabledRestricted: ["outra"],
    env: { MEDIA_DIR: media },
  });
  const server = await new Promise((r) => {
    const s = app.listen(0, "127.0.0.1", () => r(s));
  });
  t.after(async () => {
    await new Promise((r) => server.close(r));
    app.locals.store.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.equal(
    (await fetch(`${base}/media/restritas/fonte-x/a.png`)).status,
    404,
  );
  const app2 = createApp({
    dataPath,
    dbPath: join(dir, "app2.sqlite"),
    enabledRestricted: ["fonte-x"],
    env: { MEDIA_DIR: media },
  });
  const server2 = await new Promise((r) => {
    const s = app2.listen(0, "127.0.0.1", () => r(s));
  });
  t.after(async () => {
    await new Promise((r) => server2.close(r));
    app2.locals.store.close();
  });
  const base2 = `http://127.0.0.1:${server2.address().port}`;
  assert.equal(
    (await fetch(`${base2}/media/restritas/fonte-x/a.png`)).status,
    200,
  );
});

test("dedupeKey: o mesmo item recortado em cadernos diferentes conta uma vez", async () => {
  const { dedupeByText } = await import("../scripts/build-bank.mjs");
  const q = (id, sha, key) => ({
    id,
    source: "s",
    year: 2021,
    provenance: { textSha256: sha, ...(key && { dedupeKey: key }) },
  });
  const out = dedupeByText([
    q("a-37", "png1", "imagem:k37"),
    q("b-37", "png2", "imagem:k37"),
    q("c-38", "png3"),
  ]);
  assert.deepEqual(
    out.map((x) => x.id),
    ["a-37", "c-38"],
  );
});
