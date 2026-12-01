// Monta data/bank.json, o acervo carregado pelo app: ENEM (data/questions.json,
// via `npm run import`) + fontes com licença ok importadas em data/sources/.
// Toda questão sai com `source` e `rights.attribution`. De data/sources/ só
// entram itens com status "revisado" (texto literal conferido contra o PDF);
// "requer-figura" fica de fora porque a figura não é reproduzida.
// Fontes permitidas: ver ALLOWED e docs/FONTES-PUBLICAS-GOVERNO.md.
import { readFile, readdir, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { keywordTags } from "./tags.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Só fontes cuja licença permite reproduzir o texto (CC BY-ND do INEP).
export const ALLOWED = new Set(["inep-encceja", "inep-enade", "inep-revalida"]);
// Fontes sem licença aberta, importadas por decisão do autor (scripts/import-hf.mjs).
// Entram no arquivo do acervo marcadas com rights.restricted; o servidor só as
// indexa se estiverem em ENABLED_RESTRICTED_SOURCES (padrão: nenhuma).
export const RESTRICTED = new Set([
  "fuvest",
  "unicamp",
  "oab-fgv",
  "poscomp-sbc",
]);

export const ENEM_RIGHTS = {
  basis: "licenca:CC-BY-ND-3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-nd/3.0/deed.pt_BR",
};

export function tagEnem(item) {
  return {
    ...item,
    source: item.source || "enem-dev",
    rights: item.rights || {
      ...ENEM_RIGHTS,
      attribution: `INEP. ENEM ${item.year}, questão ${item.index}. Texto via ENEM API (enem.dev).`,
    },
  };
}

export function pickSource(file) {
  const restricted = RESTRICTED.has(file.source);
  if (!ALLOWED.has(file.source) && !restricted)
    throw new Error(`Fonte não autorizada no acervo: ${file.source}`);
  if (restricted && !file.items.every((i) => i.rights?.restricted))
    throw new Error(
      `Fonte restrita sem marca rights.restricted: ${file.source}`,
    );
  return file.items
    .filter((item) => item.status === (restricted ? "terceiros" : "revisado"))
    .map((item) => {
      if (item.source !== file.source || !item.rights?.attribution)
        throw new Error(`Questão ${item.id} sem origem ou atribuição.`);
      // Questão no acervo precisa de gabarito oficial (ou estar anulada).
      if (
        !item.answer?.annulled &&
        !item.alternatives.some((alt) => alt.isCorrect)
      )
        throw new Error(`Questão ${item.id} sem gabarito.`);
      return item;
    });
}

// A Formação Geral do ENADE se repete em todos os cursos da edição: a mesma
// questão (mesmo texto revisado) entra uma vez só, a do primeiro caderno.
export function dedupeByText(items) {
  const seen = new Set();
  return items.filter((q) => {
    const h = q.provenance?.textSha256;
    if (!h) return true;
    const key = `${q.source}:${q.year}:${h}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function buildBank(enem, sources) {
  const items = [
    ...enem.map(tagEnem),
    // Mesmas hashtags por palavra-chave do ENEM em todas as fontes.
    ...dedupeByText(sources.flatMap(pickSource)).map((q) => ({
      ...q,
      tags: [...new Set([...(q.tags || []), ...keywordTags(q)])],
    })),
  ];
  const ids = new Set();
  for (const { id } of items) {
    if (ids.has(id)) throw new Error(`ID repetido: ${id}`);
    ids.add(id);
  }
  return items;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = path.join(root, "data");
  const enem = JSON.parse(
    await readFile(path.join(data, "questions.json"), "utf8"),
  );
  const dir = path.join(data, "sources");
  const names = (await readdir(dir).catch(() => []))
    .filter((n) => n.endsWith(".json"))
    .sort();
  const sources = [];
  for (const n of names)
    sources.push(JSON.parse(await readFile(path.join(dir, n), "utf8")));
  const bank = buildBank(enem, sources);
  const target = path.join(data, "bank.json");
  await writeFile(`${target}.tmp`, JSON.stringify(bank));
  await rename(`${target}.tmp`, target);
  const counts = {};
  for (const q of bank) counts[q.source] = (counts[q.source] || 0) + 1;
  console.log(JSON.stringify({ total: bank.length, porFonte: counts }));
}
