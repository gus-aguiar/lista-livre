// Varredura do acervo montado (data/bank.json) atrás de caractere que a camada
// de texto do PDF guardou trocado: lista, por lote, todo caractere fora do
// conjunto esperado em prova em português (letras latinas, pontuação comum,
// aspas curvas, travessão, sinais matemáticos usuais). Só relata; quem decide
// se é troca é a leitura do caderno.
//
//   node scripts/varredura-caracteres.mjs               # caracteres raros por lote
//   node scripts/varredura-caracteres.mjs --fonte cebraspe
//   node scripts/varredura-caracteres.mjs --bank <arquivo> --json
//
// Não vê: troca por caractere comum (o "ℓ" guardado como "R", aspas duplas no
// lugar de simples), item em recorte e item fora do acervo.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Esperado: ASCII, Latin-1 de letras, grego, aspas e travessões, sinais.
const ESPERADO = /[\t\n\r -~ -¬®-ÿĀ-ſΑ-ω–—‘’“”•…′″←-↔⇒⇔∀-⋿×÷]/u;

export function caracteresRaros(item) {
  const texto = [
    item.context,
    item.alternativesIntroduction,
    ...(item.alternatives || []).map((a) => a.text),
  ].join("\n");
  const achados = {};
  for (const c of texto) {
    if (ESPERADO.test(c)) continue;
    const k = `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;
    achados[k] = (achados[k] || 0) + 1;
  }
  return achados;
}

const loteDe = (item) => item.id.replace(/-\d+(?:-[a-z][a-z0-9]{1,7})?$/, "");

export function varrerAcervo(bank, { fonte } = {}) {
  const lotes = new Map();
  for (const item of bank) {
    if (item.imageOnly) continue;
    if (fonte && !String(item.source).startsWith(fonte)) continue;
    const achados = caracteresRaros(item);
    if (!Object.keys(achados).length) continue;
    const k = loteDe(item);
    if (!lotes.has(k)) lotes.set(k, { lote: k, fonte: item.source, itens: [] });
    lotes.get(k).itens.push({ id: item.id, caracteres: achados });
  }
  return [...lotes.values()].sort((a, b) => a.lote.localeCompare(b.lote));
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (nome) => {
    const i = args.indexOf(nome);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const file = opt("--bank") ?? path.join(root, "data", "bank.json");
  const bank = JSON.parse(await readFile(file, "utf8"));
  const lotes = varrerAcervo(bank, { fonte: opt("--fonte") });
  if (args.includes("--json")) {
    console.log(JSON.stringify(lotes, null, 1));
    return;
  }
  console.log(["lote", "itens", "caracteres (ocorrências)"].join("\t"));
  for (const l of lotes) {
    const soma = {};
    for (const i of l.itens)
      for (const [k, n] of Object.entries(i.caracteres))
        soma[k] = (soma[k] || 0) + n;
    console.log(
      [
        l.lote,
        l.itens.map((i) => i.id.slice(l.lote.length + 1)).join(","),
        Object.entries(soma)
          .map(([k, n]) => `${k}×${n}`)
          .join(" "),
      ].join("\t"),
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
