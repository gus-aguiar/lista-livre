// STRATEGY H4: baixa as imagens das questões do ENEM (enem.dev) para o
// snapshot local, fora do Git. build-bank troca a URL remota pela local quando
// o arquivo existe; o que faltar continua apontando para a origem.
// Educado com a origem: uma requisição por vez, pausa entre elas, retomável.
// Uso: node scripts/import-enem-images.mjs
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "data/media/enem");
const PAUSE_MS = 700;

export const localName = (url) => {
  const ext = (
    url.match(/\.(png|jpe?g|gif|svg|webp)(?:\?|$)/i)?.[1] || "png"
  ).toLowerCase();
  return `${createHash("sha256").update(url).digest("hex").slice(0, 24)}.${ext}`;
};

export function imageUrls(questions) {
  const urls = new Set();
  for (const q of questions) {
    const text = `${q.context || ""}\n${q.alternativesIntroduction || ""}`;
    for (const m of text.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g))
      urls.add(m[1]);
    for (const f of q.files || []) if (/^https?:/.test(f)) urls.add(f);
    for (const a of q.alternatives || [])
      if (/^https?:/.test(a.file || "")) urls.add(a.file);
  }
  return [...urls].filter(
    (u) => /^https:\/\/enem\.dev\//.test(u) && !u.includes("broken-image"),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const questions = JSON.parse(
    await readFile(path.join(root, "data/questions.json"), "utf8"),
  );
  await mkdir(dir, { recursive: true });
  const urls = imageUrls(questions);
  let done = 0,
    skipped = 0,
    failed = [];
  for (const url of urls) {
    const target = path.join(dir, localName(url));
    if (
      await access(target).then(
        () => true,
        () => false,
      )
    ) {
      skipped++;
      continue;
    }
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await writeFile(target, Buffer.from(await res.arrayBuffer()));
      done++;
    } catch (e) {
      failed.push({ url, erro: e.message });
    }
    if ((done + failed.length) % 100 === 0)
      console.log(`${done + skipped}/${urls.length} (falhas ${failed.length})`);
    await new Promise((r) => setTimeout(r, PAUSE_MS));
  }
  await writeFile(
    path.join(dir, "manifest.json"),
    JSON.stringify(
      {
        total: urls.length,
        baixadas: done + skipped,
        falhas: failed,
        em: new Date().toISOString(),
      },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({
      total: urls.length,
      novas: done,
      ja: skipped,
      falhas: failed.length,
    }),
  );
}
