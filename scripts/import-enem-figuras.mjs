// Recupera do caderno oficial do INEP as figuras que a ENEM API devolve como
// broken-image.svg e as figuras do texto-base que a ENEM API não devolve
// (scripts/enem/textos-*.json). Lê scripts/enem/*.json, baixa o caderno com
// fetch-oficial (cache, robots, pausa), confere o sha256 e recorta cada figura
// para data/media/enem/<id>-<n>.png. O `npm run bank` troca o marcador pela
// figura quando o arquivo existe (fixFigures em build-bank.mjs).
// Uso: node scripts/import-enem-figuras.mjs
import { readFile, readdir, mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { fetchOficial } from "./fetch-oficial.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DPI = 200;

export const figureName = (id, n) => `${id}-${n}.png`;

// Junta scripts/enem/figuras-*.json (figura quebrada na ENEM API) e
// scripts/enem/textos-*.json (texto-base ausente na ENEM API) em { questoes }.
export async function loadFigures(dir = path.join(root, "scripts/enem")) {
  const out = { cadernos: {}, questoes: {} };
  const names = (await readdir(dir).catch(() => []))
    .filter((n) => /^(figuras|textos)-.*\.json$/.test(n))
    .sort();
  for (const n of names) {
    const file = JSON.parse(await readFile(path.join(dir, n), "utf8"));
    for (const [id, q] of Object.entries(file.questoes)) {
      if (out.questoes[id]) throw new Error(`Questão repetida: ${id}`);
      const caderno = file.cadernos[q.caderno];
      if (!caderno) throw new Error(`Caderno desconhecido em ${id}`);
      out.questoes[id] = { ...q, caderno };
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.join(root, "data/media/enem");
  await mkdir(dir, { recursive: true });
  const { questoes } = await loadFigures();
  const px = (v) => String(Math.round((v * DPI) / 72));
  let total = 0;
  for (const [id, q] of Object.entries(questoes)) {
    const pdf = await fetchOficial(q.caderno.url);
    if (pdf.sha256 !== q.caderno.sha256)
      throw new Error(`sha256 do caderno mudou: ${q.caderno.url}`);
    (q.figuras || []).forEach(({ recorte: r }, k) => {
      if (!r) return;
      const target = path.join(dir, figureName(id, k + 1));
      execFileSync("pdftoppm", [
        "-png",
        "-r",
        String(DPI),
        "-f",
        String(r.page),
        "-l",
        String(r.page),
        "-x",
        px(r.x),
        "-y",
        px(r.y),
        "-W",
        px(r.w),
        "-H",
        px(r.h),
        "-singlefile",
        pdf.file,
        target.replace(/\.png$/, ""),
      ]);
      total++;
      console.log(path.relative(root, target));
    });
  }
  console.log(JSON.stringify({ figuras: total }));
}
