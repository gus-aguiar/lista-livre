// Varredura do acervo montado (data/bank.json) atrás de fórmula que a camada
// de texto do PDF (ou a fonte de terceiros) trouxe quebrada e que não virou
// recorte. Só relata; não escreve nada.
//
// Graves (o item perde sentido ou muda de valor):
//   operador    operadores soltos, sem operando: "h = − + , em que é a";
//   nome        o símbolo sumiu e ficou o buraco: ", em que é a distância",
//               "aproximado de ,", "triângulo retângulo , de", "Se = 60";
//   controle    caractere de controle ou de uso privado (fonte de símbolos sem
//               mapa Unicode: ≤, ≈, ∧, marcador) no texto;
//   potencia    potência de dez sem o expoente marcado ("2,0 x 104 V" por
//               2,0 × 10⁴; "4π × 10−7"), ou "150e–x";
//   indice      índice de sequência achatado ("an = 2 × an – 2", "xn+1").
// Leves (sobrescrito achatado, ainda legível):
//   unidade     "cm2", "km2", "m3", ou unidade seguida de pontuação solta
//               ("4.000 cm .");
//   substituto  U+FFFD (caractere que a fonte não soube decodificar).
//
//   node scripts/varredura-formulas.mjs                 # totais por fonte e por lote
//   node scripts/varredura-formulas.mjs --json          # relatório completo
//   node scripts/varredura-formulas.mjs --bank <arquivo>
//   node scripts/varredura-formulas.mjs --fonte cebraspe # só fontes com esse prefixo
//
// O que a regra NÃO vê está em docs/FONTES-RESTRITAS.md (Varredura de fórmulas).
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const OP = "=+−×÷·<>≤≥±∈";
export const REGRAS = {
  operador: new RegExp(
    `(?:^|\\s)[${OP}]\\s+[${OP}](?:\\s|$)|(?:^|\\s)[=+−×÷±]\\s*[,;](?:\\s|$)|=\\s+(?:é|são|em que|onde)\\b`,
    "m",
  ),
  nome: /,\s*(?:em que|onde|na qual|no qual)\s+(?:é|são|representa|denota|indica)\s+(?:a|o|as|os|um|uma)\b|\b(?:triângulo|quadrilátero|segmento|pontos?|reta|ângulo|vértices?|função|matriz|conjunto|vetor|polinômio)(?:\s+retângulo)?\s+(?:,|corresponda\b|e\s+correspondam\b)|\b(?:aproximado de|igual a|valor de|medida de)\s+[,.](?:\s|$)|(?:^|[.;]\s+)Se\s+[=∈<>]/m,
  controle: /[\u0000-\u0008\u000B\u000C\u000E-\u001F-]/,
  potencia:
    /\d,\d+\s*[×x·]\s*10\s?[–−-]?\s?\d{1,2}\b(?![.,]?\d)|[×x·]\s*10\s?[–−]\s?\d{1,2}\b|\b\d+(?:,\d+)?e\s?[–−]\s?[a-z0-9]\b/,
  indice:
    /\b([a-z])n\s*=[^.]{0,30}\b\1n\s*[–−-]\s*\d|\b[a-z]n\s?\+\s?1\s*=|=\s*[a-z]n\s?[–−]\s?1\b/,
  unidade: /\b(?:cm|mm|km|dm|m)[23]\b|\d\s*(?:cm|mm|km|dm|m)\s+[.,;](?:\s|$)/,
  substituto: /�/,
};
export const GRAVES = ["operador", "nome", "controle", "potencia", "indice"];
export const LEVES = ["unidade", "substituto"];

// Bloco de código (cercado por crases) não é fórmula.
const semCodigo = (t) => String(t || "").replace(/```[\s\S]*?```/g, " ");

// Primeiro trecho de cada regra em cada item: { regra: { campo, trecho } }.
export function formulaQuebrada(item) {
  const campos = [
    ["texto de apoio", item.context],
    ["enunciado", item.alternativesIntroduction],
    ...(item.alternatives || []).map((a) => [
      `alternativa ${a.letter}`,
      a.text,
    ]),
  ];
  const achados = {};
  for (const [regra, re] of Object.entries(REGRAS))
    for (const [campo, bruto] of campos) {
      const t = semCodigo(bruto);
      const m = t.match(re);
      if (!m) continue;
      achados[regra] = {
        campo,
        trecho: t
          .slice(Math.max(0, m.index - 40), m.index + m[0].length + 40)
          .replace(/\s+/g, " ")
          .trim(),
      };
      break;
    }
  return achados;
}

// Lote = id sem o número final ("cebraspe-pc-ro-2022-agente-42" → "…-agente").
const loteDe = (item) => item.id.replace(/-\d+(?:-[a-z][a-z0-9]{1,7})?$/, "");

export function varrerAcervo(bank, { fonte } = {}) {
  const lotes = new Map();
  for (const item of bank) {
    // Recorte não tem texto; fora do acervo não aparece.
    if (item.imageOnly) continue;
    if (fonte && !String(item.source).startsWith(fonte)) continue;
    const achados = formulaQuebrada(item);
    if (!Object.keys(achados).length) continue;
    const k = loteDe(item);
    if (!lotes.has(k)) lotes.set(k, { lote: k, fonte: item.source, itens: [] });
    lotes.get(k).itens.push({ id: item.id, ...achados });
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
  const regras = [...GRAVES, ...LEVES];
  const conta = (l, r) => l.itens.filter((i) => i[r]).length;
  const grave = (l) => l.itens.filter((i) => GRAVES.some((r) => i[r]));
  console.log(["lote", "graves", ...regras, "itens graves"].join("\t"));
  const tot = Object.fromEntries(["graves", ...regras].map((k) => [k, 0]));
  for (const l of lotes) {
    tot.graves += grave(l).length;
    for (const r of regras) tot[r] += conta(l, r);
    console.log(
      [
        l.lote,
        grave(l).length,
        ...regras.map((r) => conta(l, r)),
        grave(l)
          .map((i) => i.id.slice(l.lote.length + 1))
          .join(","),
      ].join("\t"),
    );
  }
  console.log(
    [
      `TOTAL (${lotes.length} lotes com achado, ${bank.length} itens no acervo)`,
      ...Object.values(tot),
    ].join("\t"),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
