// Importa provas de fontes SEM licença aberta (Fuvest, Unicamp, OAB/FGV,
// POSCOMP/SBC) a partir de datasets públicos do Hugging Face. Decisão do
// autor, assumindo o risco, com mitigações: atribuição por questão, página
// /direitos com pedido de remoção e flag por fonte (ENABLED_RESTRICTED_SOURCES).
// Por padrão o servidor NÃO indexa nenhuma fonte restrita.
// Ver docs/FONTES-RESTRITAS.md e docs/DECISOES-PENDENTES.md.
//
// Uso: node scripts/import-hf.mjs
import https from "node:https";
import { createHash } from "node:crypto";
import { mkdir, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { parquetReadObjects } from "hyparquet";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (b) => createHash("sha256").update(b).digest("hex");

// Revisão e SHA-256 fixados: qualquer mudança no dataset para a importação.
export const DATASETS = {
  bluex: {
    repo: "portuguese-benchmark-datasets/BLUEX",
    rev: "cb5d60a88a4fd9f20ad4c3ea55085c7155396836",
    file: "data/questions-00000-of-00001.parquet",
    sha256: "da245685d1539158f715a6960bb12f0264834a891da625250a66d7f5852c756c",
    credit: "BLUEX (Almeida et al., 2023), Hugging Face",
  },
  oab: {
    repo: "eduagarcia/oab_exams",
    rev: "fe810531d30e7799dd83c2e5be302ca2f2bdf930",
    file: "data/train-00000-of-00001.parquet",
    sha256: "748750470e4a62d12cf6817cb9ef9a1a279e85d1e821b356921bfb31d306ce59",
    credit: "oab_exams (Garcia), Hugging Face",
  },
  poscomp: {
    repo: "maritaca-ai/poscomp",
    rev: "9bdc9e19274f6f8dc80df7e0d58c2108be130f7f",
    file: "data/train-00000-of-00001.parquet",
    sha256: "0b60b0920dc81985d4394e9216596d10f7d17db938a0795ca0a2376c1cb3f751",
    credit: "poscomp (Maritaca AI), Hugging Face",
  },
};

// Fontes restritas: id → metadados do exame e do dono dos direitos.
export const RESTRICTED = {
  fuvest: { nome: "Fuvest", banca: "Fuvest", kind: "vestibular" },
  unicamp: { nome: "Unicamp", banca: "Comvest/Unicamp", kind: "vestibular" },
  "oab-fgv": {
    nome: "Exame de Ordem (OAB)",
    banca: "FGV",
    kind: "exame-ordem",
  },
  "poscomp-sbc": { nome: "POSCOMP", banca: "SBC", kind: "pos-graduacao" },
};

const BLUEX_DISCIPLINE = {
  english: "linguagens",
  portuguese: "linguagens",
  mathematics: "matematica",
  physics: "ciencias-natureza",
  chemistry: "ciencias-natureza",
  biology: "ciencias-natureza",
  history: "ciencias-humanas",
  geography: "ciencias-humanas",
  philosophy: "ciencias-humanas",
  sociology: "ciencias-humanas",
};

// Rótulos dos datasets (inglês) → hashtags em português, no padrão do ENEM.
export const TAGS_PT = {
  english: "ingles",
  portuguese: "portugues",
  mathematics: "matematica",
  physics: "fisica",
  chemistry: "quimica",
  biology: "biologia",
  history: "historia",
  geography: "geografia",
  philosophy: "filosofia",
  sociology: "sociologia",
  ethics: "etica",
  international: "direito-internacional",
  constitutional: "direito-constitucional",
  business: "direito-empresarial",
  consumer: "direito-do-consumidor",
  civil: "direito-civil",
  "civil-procedure": "processo-civil",
  administrative: "direito-administrativo",
  taxes: "direito-tributario",
  labour: "direito-do-trabalho",
  "labour-procedure": "processo-do-trabalho",
  environmental: "direito-ambiental",
  criminal: "direito-penal",
  "criminal-procedure": "processo-penal",
  children: "eca",
  "human-rights": "direitos-humanos",
  philosophy_law: "filosofia-do-direito",
  computer_technology: "tecnologia-da-computacao",
  computer_fundamentals: "fundamentos-da-computacao",
  software_engineering: "engenharia-de-software",
  graph_theory: "teoria-dos-grafos",
  data_structures: "estruturas-de-dados",
  analytic_geometry: "geometria-analitica",
  mathematical_logic: "logica-matematica",
  compilers: "compiladores",
  data_organization: "organizacao-de-dados",
  algorithm_analysis: "analise-de-algoritmos",
  linear_algebra: "algebra-linear",
  artificial_intelligence: "inteligencia-artificial",
  graphic_computing: "computacao-grafica",
  discrete_mathematics: "matematica-discreta",
  database: "banco-de-dados",
  computer_architecture: "arquitetura-de-computadores",
  image_processing: "processamento-de-imagens",
  combinatorics: "analise-combinatoria",
  distributed_systems: "sistemas-distribuidos",
  formal_languages: "linguagens-formais",
  digital_circuits: "circuitos-digitais",
  programming_techniques: "tecnicas-de-programacao",
  calculus: "calculo",
  computer_networks: "redes-de-computadores",
  probability_statistics: "probabilidade-e-estatistica",
  programming_languages: "linguagens-de-programacao",
  operational_systems: "sistemas-operacionais",
};
export const tagPt = (t) => {
  const k = String(t || "").toLowerCase();
  if (k === "philosophy" || k === "philoshopy") return null; // tratado por fonte
  return TAGS_PT[k] || null;
};

// Fim de linha com hífen no texto do dataset (extraído de PDF):
// "tem-\n-se" (hífen repetido, convenção brasileira) → "tem-se";
// "X-\nY": mantém o hífen se Y é pronome enclítico ou se a forma com hífen
// aparece em outro ponto do corpus; senão é quebra silábica → "XY".
const ENCLITIC =
  /^(?:se|me|te|lhe|lhes|nos|vos|o|a|os|as|lo|la|los|las|no|na|nas)\b/;
export function fixLineHyphens(text, known = new Set()) {
  // Separador de quebra: hífen seguido de fim de linha, ou de espaço quando o
  // dataset já achatou a linha ("generali- zação").
  return String(text)
    .replace(/(\p{L})-(?:[ \t]*\n[ \t]*|[ \t]+)-(\p{L})/gu, "$1-$2")
    .replace(
      /(\S*\p{L})-(?:[ \t]*\n[ \t]*|[ \t]+)(\p{L}+)/gu,
      (m, left, right) => {
        // "pré- e pós-operatório": hífen suspenso antes de conjunção, não mexe.
        if (/^(?:e|ou)$/.test(right)) return m;
        const lw = left.split(/[\s(“"]/).pop();
        const hyph = `${lw}-${right}`.toLowerCase();
        const joined = `${lw}${right}`.toLowerCase();
        if (WORDS.has(joined) && !known.has(hyph)) return `${left}${right}`;
        const keep =
          ENCLITIC.test(right) || known.has(hyph) || /^\p{Lu}/u.test(right);
        return keep ? `${left}-${right}` : `${left}${right}`;
      },
    );
}

// Palavras com hífen vistas no meio da linha em todo o corpus (preenchido
// antes de mapear; decide se "X-\nY" é palavra composta).
export const KNOWN = new Set();
// Palavras simples do corpus (decide "reme-\nte" → "remete").
export const WORDS = new Set();
export function learnHyphenated(text) {
  for (const w of String(text).matchAll(/\p{L}+-\p{L}+/gu))
    KNOWN.add(w[0].toLowerCase());
  for (const w of String(text).matchAll(/(?<![\p{L}-])\p{L}+(?![\p{L}-])/gu))
    WORDS.add(w[0].toLowerCase());
}

const WARNING =
  "Transcrição de terceiros (dataset público), sem licença do dono da prova e não conferida com o caderno oficial.";

// "a) texto" / "A) texto" → { letter: "A", text }
export function splitChoice(raw, fallbackLetter) {
  raw = fixLineHyphens(String(raw), KNOWN);
  const m = String(raw).match(/^\s*([a-eA-E])\)\s*([\s\S]*)$/);
  return m
    ? {
        letter: m[1].toUpperCase(),
        text: m[2].replace(/\s*\n\s*/g, " ").trim(),
      }
    : {
        letter: fallbackLetter,
        text: String(raw)
          .replace(/\s*\n\s*/g, " ")
          .trim(),
      };
}

// Texto de prova do dataset: quebras de linha do diagramador viram espaço;
// linha em branco separa parágrafos; [IMAGE n] vira imagem.
export function cleanText(text, imageUrl, known) {
  return (
    fixLineHyphens(String(text), known)
      .trim()
      .split(/\n\s*\n/)
      // Linhas de tabela Markdown ("| a | b |") mantêm a quebra de linha.
      .map((p) =>
        p
          .split("\n")
          .map((l) => l.trim())
          .reduce(
            (out, line) =>
              !out
                ? line
                : out +
                  (/^\|/.test(line) || /\|$/.test(out) ? "\n" : " ") +
                  line,
            "",
          )
          .trim(),
      )
      .filter(Boolean)
      .join("\n\n")
      .replace(
        /\[IMAGE (\d+)\]/g,
        (_, n) => `\n\n![](${imageUrl(Number(n))})\n\n`,
      )
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

function rights(source, attribution) {
  return {
    basis: "sem-licenca:decisao-do-autor",
    restricted: true,
    owner: RESTRICTED[source].banca,
    attribution,
    takedown: "/direitos",
  };
}

export function mapBluex(row) {
  const m = row.id.match(/^(USP|UNICAMP)_(\d{4})(?:_(\d+)_day(\d))?_?(\d+)?$/);
  if (!m) return { skip: `id inesperado: ${row.id}` };
  if (row.alternatives_type !== "string")
    return { skip: "alternativas em imagem" };
  if (!row.answer) return { skip: "sem gabarito no dataset" };
  const source = m[1] === "USP" ? "fuvest" : "unicamp";
  const year = Number(m[2]);
  const number = Number(row.number);
  const slug = row.id.toLowerCase().replace(/_/g, "-");
  const id = `${source}-${slug.replace(/^(usp|unicamp)-/, "")}`;
  const images = (row.associated_images || []).map(
    (_, k) => `/media/bluex/${id}-${k}.png`,
  );
  const answer = String(row.answer).toUpperCase();
  const alternatives = row.alternatives.map((a, k) => {
    const alt = splitChoice(a, "ABCDE"[k]);
    return { ...alt, file: null, isCorrect: alt.letter === answer };
  });
  const { nome } = RESTRICTED[source];
  const day = m[4] ? `, ${m[4]}º dia` : "";
  return {
    id,
    title: `Questão ${number} - ${nome} ${year}`,
    year,
    index: number,
    discipline: BLUEX_DISCIPLINE[row.subject?.[0]] || "ciencias-humanas",
    context: cleanText(row.question, (n) => images[n], KNOWN),
    alternativesIntroduction: "",
    alternatives,
    files: [],
    tags: [...(row.subject || []).map(tagPt).filter(Boolean), source],
    sourceUrl: null,
    language: null,
    qualityWarnings: [WARNING],
    source,
    exam: {
      kind: RESTRICTED[source].kind,
      banca: RESTRICTED[source].banca,
      nome,
      edicao: year,
      curso: null,
    },
    status: "terceiros",
    images: (row.associated_images || []).map((b64, k) => ({
      url: images[k],
      b64,
    })),
    rights: rights(
      source,
      `${RESTRICTED[source].banca}, vestibular ${year}${day}, questão ${number}. Transcrição: ${DATASETS.bluex.credit}.`,
    ),
  };
}

export function mapOab(row) {
  const answer = row.answerKey;
  if (!answer) return { skip: "sem gabarito no dataset" };
  const id = `oab-fgv-${row.exam_id}-${row.question_number}`;
  const [year, edition] = String(row.exam_id).split("-");
  return {
    id,
    title: `Questão ${row.question_number} - OAB ${row.exam_id}`,
    year: Number(year),
    index: Number(row.question_number),
    discipline: "direito",
    context: cleanText(row.question, () => "", KNOWN),
    alternativesIntroduction: "",
    alternatives: row.choices.text.map((text, k) => ({
      letter: row.choices.label[k],
      text: fixLineHyphens(String(text), KNOWN)
        .replace(/\s*\n\s*/g, " ")
        .trim(),
      file: null,
      isCorrect: !row.nullified && row.choices.label[k] === answer,
    })),
    files: [],
    tags: [
      "oab",
      /^philos/i.test(row.question_type || "")
        ? "filosofia-do-direito"
        : tagPt(row.question_type),
    ].filter(Boolean),
    sourceUrl: null,
    language: null,
    qualityWarnings: row.nullified ? [WARNING, "Questão anulada."] : [WARNING],
    source: "oab-fgv",
    exam: {
      kind: "exame-ordem",
      banca: "FGV",
      nome: "Exame de Ordem (OAB)",
      edicao: Number(year),
      aplicacao: `${Number(edition)}º exame de ${year}`,
      curso: null,
    },
    answer: {
      letter: row.nullified ? null : answer,
      annulled: Boolean(row.nullified),
    },
    status: "terceiros",
    images: [],
    rights: rights(
      "oab-fgv",
      `FGV/OAB, Exame de Ordem ${row.exam_id}, questão ${row.question_number}. Transcrição: ${DATASETS.oab.credit}.`,
    ),
  };
}

export function mapPoscomp(row) {
  if (row.alternatives_type && row.alternatives_type !== "string")
    return { skip: "alternativas em imagem" };
  if (!row.answer) return { skip: "sem gabarito no dataset" };
  const m = row.id.match(/^POSCOMP_(\d{4})_(\d+)$/);
  if (!m) return { skip: `id inesperado: ${row.id}` };
  const year = Number(m[1]);
  const id = `poscomp-sbc-${year}-${m[2]}`;
  const images = (row.associated_images || []).map(
    (_, k) => `/media/poscomp/${id}-${k}.png`,
  );
  const answer = String(row.answer).toUpperCase();
  return {
    id,
    title: `Questão ${row.number} - POSCOMP ${year}`,
    year,
    index: Number(row.number),
    discipline: "computacao",
    context: cleanText(row.question, (n) => images[n], KNOWN),
    alternativesIntroduction: "",
    alternatives: row.alternatives.map((a, k) => {
      const alt = splitChoice(a, "ABCDE"[k]);
      return { ...alt, file: null, isCorrect: alt.letter === answer };
    }),
    files: [],
    tags: [...(row.subject || []).map(tagPt).filter(Boolean), "poscomp"],
    sourceUrl: null,
    language: null,
    qualityWarnings: [WARNING],
    source: "poscomp-sbc",
    exam: {
      kind: "pos-graduacao",
      banca: "SBC",
      nome: "POSCOMP",
      edicao: year,
      curso: null,
    },
    status: "terceiros",
    images: (row.associated_images || []).map((b64, k) => ({
      url: images[k],
      b64,
    })),
    rights: rights(
      "poscomp-sbc",
      `SBC, POSCOMP ${year}, questão ${row.number}. Transcrição: ${DATASETS.poscomp.credit}.`,
    ),
  };
}

// Item do dataset só entra com letras em sequência e gabarito resolvido.
export function validate(item) {
  const letters = item.alternatives.map((a) => a.letter).join("");
  if (!"ABCDE".startsWith(letters) || letters.length < 4)
    return `letras irregulares (${letters})`;
  if (!item.answer?.annulled && !item.alternatives.some((a) => a.isCorrect))
    return "gabarito não corresponde a nenhuma alternativa";
  if (!item.context.trim()) return "enunciado vazio";
  return null;
}

function get(url, redirects = 5) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        if (
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location &&
          redirects
        ) {
          res.resume();
          return resolve(
            get(new URL(res.headers.location, url).href, redirects - 1),
          );
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode}: ${url}`));
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(Buffer.concat(chunks)));
        res.on("error", reject);
      })
      .on("error", reject);
  });
}

async function load(key) {
  const d = DATASETS[key];
  const bytes = await get(
    `https://huggingface.co/datasets/${d.repo}/resolve/${d.rev}/${d.file}`,
  );
  if (sha256(bytes) !== d.sha256)
    throw new Error(`SHA-256 diferente do fixado para ${d.repo}.`);
  const file = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  );
  return parquetReadObjects({ file });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mappers = { bluex: mapBluex, oab: mapOab, poscomp: mapPoscomp };
  const bySource = {};
  for (const key of Object.keys(DATASETS)) {
    const rows = await load(key);
    for (const row of rows)
      for (const t of [
        row.question,
        ...(row.alternatives || row.choices?.text || []),
      ])
        learnHyphenated(String(t).replace(/-\s+/g, " "));
    for (const row of rows) {
      const item = mappers[key](row);
      const source =
        item.source ||
        (key === "bluex"
          ? row.id.startsWith("USP")
            ? "fuvest"
            : "unicamp"
          : key === "oab"
            ? "oab-fgv"
            : "poscomp-sbc");
      bySource[source] ||= { items: [], skipped: [] };
      const problem = item.skip || validate(item);
      if (problem)
        bySource[source].skipped.push({ id: row.id, motivo: problem });
      else bySource[source].items.push(item);
    }
  }
  for (const [source, { items, skipped }] of Object.entries(bySource)) {
    const ids = new Set();
    for (const item of items) {
      if (ids.has(item.id)) throw new Error(`ID repetido: ${item.id}`);
      ids.add(item.id);
      for (const img of item.images) {
        const target = path.join(root, "data", img.url);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, Buffer.from(img.b64, "base64"));
      }
      delete item.images;
    }
    const output = {
      source,
      restricted: true,
      license: "nenhuma (sem autorização do dono da prova; decisão do autor)",
      owner: RESTRICTED[source].banca,
      retrievedAt: new Date().toISOString(),
      count: items.length,
      foraDoAcervo: skipped,
      items,
    };
    const target = path.join(root, "data/sources", `restrita-${source}.json`);
    await writeFile(`${target}.tmp`, JSON.stringify(output));
    await rename(`${target}.tmp`, target);
    console.log(
      JSON.stringify({
        source,
        importadas: items.length,
        fora: skipped.length,
      }),
    );
  }
}
