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
import { localName } from "./import-enem-images.mjs";
import { figureName, loadFigures } from "./import-enem-figuras.mjs";
import { existsSync } from "node:fs";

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
  "upe-ssa",
  "uem",
  "ueg",
  "uel",
  "udesc",
  "ufjf-pism",
  "ufla-pas",
  "ufrgs",
  // Acervo amplo (docs/ROADMAP-ACERVO.md): PDFs oficiais conferidos.
  "cebraspe-inss",
  "cebraspe-prf",
  "cebraspe-tse",
  "cebraspe-stj",
  "cebraspe-tce-mg",
  "cebraspe-tce-rs",
  "cesgranrio-bb",
  "cesgranrio-caixa",
  "cesgranrio-transpetro",
  "cesgranrio-bndes",
  "cesgranrio-cnu",
  "cebraspe-pf",
  "cebraspe-petrobras",
  "cebraspe-trt10",
  "cebraspe-tce-rn",
  "cebraspe-tcu",
  "cebraspe-mec",
  "cebraspe-mcom",
  "cebraspe-see-pe",
  "cebraspe-sesau-al",
  "cebraspe-seduc-pi",
  "cebraspe-seres-pe",
  "cebraspe-seed-se",
  "cebraspe-seed-pr",
  "cebraspe-fub",
  "cebraspe-pc-pb",
  "cebraspe-pc-ce",
  "cebraspe-pge-es",
  "cebraspe-pm-al",
  "cebraspe-cbm-al",
  "cebraspe-pc-al",
  "cebraspe-pc-df",
  "cebraspe-pm-to",
  "cebraspe-depen",
  "cebraspe-dataprev",
  "cebraspe-serpro",
  "cebraspe-seris-al",
  "cebraspe-pm-df",
  "cebraspe-icmbio",
  "cebraspe-pc-mg",
  "cebraspe-pc-ro",
  "cebraspe-ibama",
  "cebraspe-banrisul",
  "cebraspe-sefaz-rj",
  "cebraspe-sefaz-se",
  "cebraspe-seduc-recife",
  "cebraspe-tj-pa",
  "cebraspe-tj-es",
  "cebraspe-trf6",
  "cebraspe-telebras",
  "cebraspe-mp-ce",
]);

export const ENEM_RIGHTS = {
  basis: "licenca:CC-BY-ND-3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-nd/3.0/deed.pt_BR",
};

// H4: imagem do ENEM baixada para data/media/enem passa a ser servida daqui;
// a que faltar continua apontando para a origem.
export function localizeImages(item, has) {
  const swap = (url) =>
    /^https:\/\/enem\.dev\//.test(url || "") && has(localName(url))
      ? `/media/enem/${localName(url)}`
      : url;
  const md = (t) =>
    String(t || "").replace(
      /(!\[[^\]]*\]\()(https?:\/\/[^)\s]+)(\))/g,
      (m, a, u, b) => a + swap(u) + b,
    );
  return {
    ...item,
    context: md(item.context),
    alternativesIntroduction: md(item.alternativesIntroduction),
    files: (item.files || []).map(swap),
    alternatives: (item.alternatives || []).map((a) => ({
      ...a,
      file: a.file ? swap(a.file) : a.file,
    })),
  };
}

// Figura que a ENEM API devolve como broken-image.svg, recuperada do caderno
// oficial (scripts/enem/figuras-*.json + import-enem-figuras.mjs). Só troca se
// todos os marcadores da questão tiverem substituto e os recortes existirem;
// senão a questão segue como veio, com o aviso da fonte.
const BROKEN = /!\[[^\]]*\]\(https:\/\/enem\.dev\/broken-image\.svg\)/g;
export function fixFigures(item, fixes, has) {
  const fix = fixes?.[item.id];
  if (!fix?.figuras || fix.context) return item;
  const found = String(item.context || "").match(BROKEN)?.length ?? 0;
  const ready = fix.figuras.every(
    (f, k) => f.texto || has(figureName(item.id, k + 1)),
  );
  if (found !== fix.figuras.length || !ready) return item;
  let k = 0;
  const context = item.context.replace(BROKEN, () => {
    const f = fix.figuras[k++];
    return f.texto ?? `![](/media/enem/${figureName(item.id, k)})`;
  });
  return {
    ...item,
    context,
    qualityWarnings: (item.qualityWarnings || []).filter(
      (w) => !/imagem indisponível/i.test(w),
    ),
    rights: {
      ...item.rights,
      attribution: `${item.rights.attribution} Figura do caderno oficial (${fix.caderno.nome}).`,
    },
  };
}

// Texto-base que a ENEM API não devolve (a questão chega só com a pergunta
// final), transcrito do caderno oficial em scripts/enem/textos-*.json sem mudar
// palavras. `{{figura N}}` no texto vira o recorte N do caderno. Só preenche
// se a questão ainda estiver sem contexto e os recortes existirem; senão ela
// segue como veio (e fica `incomplete`, fora da busca).
export function fillContext(item, fixes, has) {
  const fix = fixes?.[item.id];
  if (!fix?.context || String(item.context || "").trim()) return item;
  const figures = fix.figuras || [];
  if (!figures.every((f, k) => has(figureName(item.id, k + 1)))) return item;
  const context = fix.context.replace(
    /\{\{figura (\d+)\}\}/g,
    (m, n) => `![](/media/enem/${figureName(item.id, Number(n))})`,
  );
  return {
    ...item,
    context,
    rights: {
      ...item.rights,
      attribution: `${item.rights.attribution} Texto-base do caderno oficial (${fix.caderno.nome}, p. ${fix.pagina}).`,
    },
  };
}

// Área pela numeração do caderno oficial. A ENEM API devolve algumas questões
// com `discipline` de outra área (ex.: 2023, questão 93, de Ciências da
// Natureza, como ciencias-humanas). No caderno a área é fixa por faixa de 45
// questões, em ordem que mudou entre edições (conferida nos cadernos azuis do
// INEP, 1º e 2º dia, de 2009 a 2023; ver docs/SOURCES.md). Edição fora dessa
// lista ou número fora de 1 a 180: devolve null e a área da fonte fica.
const CH = "ciencias-humanas";
const CN = "ciencias-natureza";
const LC = "linguagens";
const MT = "matematica";
const ENEM_AREAS = [CH, CN, LC, MT];
export function enemArea(year, index) {
  if (!Number.isInteger(index) || index < 1 || index > 180) return null;
  if (!Number.isInteger(year) || year < 2009 || year > 2023) return null;
  const order =
    year === 2009
      ? [CN, CH, LC, MT]
      : year <= 2016
        ? [CH, CN, LC, MT]
        : [LC, CH, CN, MT];
  return order[Math.floor((index - 1) / 45)];
}

// Troca a área (e a tag de área) quando a da fonte não bate com a do caderno.
export function fixArea(item) {
  const area = enemArea(item.year, item.index);
  if (!area || item.discipline === area) return item;
  return {
    ...item,
    discipline: area,
    ...(item.tags && {
      tags: [
        ...new Set(item.tags.map((t) => (ENEM_AREAS.includes(t) ? area : t))),
      ],
    }),
  };
}

export function tagEnem(item) {
  return {
    ...item,
    source: item.source || "enem-dev",
    // Taxonomia dos filtros (banca/órgão): o ENEM é aplicado pelo INEP.
    exam: item.exam || {
      kind: "vestibular",
      banca: "INEP",
      orgao:
        "Instituto Nacional de Estudos e Pesquisas Educacionais Anísio Teixeira",
      nome: "ENEM",
      edicao: item.year,
      cargo: null,
    },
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
  return (
    file.items
      // Restrita: "terceiros" (transcrição de dataset) ou "revisado" (conferida
      // contra o PDF oficial pelo importador por caderno).
      .filter((item) =>
        restricted
          ? ["terceiros", "revisado"].includes(item.status)
          : item.status === "revisado",
      )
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
      })
  );
}

// A Formação Geral do ENADE se repete em todos os cursos da edição: a mesma
// questão (mesmo texto revisado) entra uma vez só, a do primeiro caderno.
export function dedupeByText(items) {
  const seen = new Set();
  return items.filter((q) => {
    // dedupeKey (imageOnly): o mesmo item recortado de cadernos diferentes
    // (PNG com diferença de pixels) conta uma vez.
    const h = q.provenance?.dedupeKey ?? q.provenance?.textSha256;
    if (!h) return true;
    const key = `${q.source}:${q.year}:${h}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Nível de ensino da questão, para o filtro (derivado da prova).
export function levelOf(q) {
  if (q.source === "inep-encceja")
    return q.exam?.nivel === "ensino-fundamental" ? "fundamental" : "medio";
  if (["enem-dev", "fuvest", "unicamp"].includes(q.source)) return "medio";
  if (q.exam?.kind === "vestibular") return "medio";
  // Concurso: nível de escolaridade exigido pelo cargo, quando declarado.
  if (["fundamental", "medio", "superior"].includes(q.exam?.nivel))
    return q.exam.nivel;
  return "superior";
}

// Questão que não dá para responder com o que está no acervo: recebe
// `incomplete` (o motivo) e o servidor não a indexa (nem busca, nem contagem,
// nem por id) até o texto ser recuperado. Só marca o que é verificável:
//  - ENEM: a ENEM API devolve algumas questões sem o texto-base, só com a
//    pergunta final ("Qual é o número de andares desse edifício?");
//  - item que cita um texto rotulado ("texto CG1A1-I") que não está no item;
//  - pergunta curta que aponta para texto/figura "precedente", "acima" etc.
// Enunciado guardado só em alternativesIntroduction ou em imagem é legítimo.
const TEXT_LABEL =
  /\btextos?\s+((?:CG|CB|CE)?\d+A\d+(?:[-–][IVX]+)?|C[GB]\w*\d\w*)/i;
const DANGLING =
  /\b(textos?|fragmento|trecho|poema|charge|tirinha|figura|gr[áa]fico|tabela|imagem|situa[çc][ãa]o hipot[ée]tica)\s+(precedentes?|anterior(?:es)?|acima|apresentad[oa]s? (?:acima|anteriormente))\b|\bcom base no trecho\b/i;
export function incompleteReason(q) {
  const context = String(q.context || "").trim();
  const intro = String(q.alternativesIntroduction || "").trim();
  const figure =
    (q.files || []).length > 0 || q.imageOnly || /!\[/.test(context + intro);
  const body = [intro, ...(q.alternatives || []).map((a) => a.text || "")].join(
    " ",
  );
  const label = body.match(TEXT_LABEL)?.[1];
  if (label && !context.toLowerCase().includes(label.toLowerCase()))
    return `texto-base ${label} não está no item`;
  if (context || figure) return null;
  if (q.source === "enem-dev" && intro && intro.length <= 200)
    return "texto-base ausente na fonte (ENEM API)";
  if (intro.length < 300 && DANGLING.test(intro))
    return "refere texto ou figura que não está no item";
  return null;
}

// Fórmula que a transcrição de terceiros achatou ("1,5 x 102" por 1,5 × 10²),
// corrigida pelo caderno oficial em scripts/correcoes/formulas.json. Só aplica
// se todas as trocas da questão casarem com o texto atual; senão ela segue
// como veio. Não mexe em gabarito.
export function fixFormulas(item, fixes) {
  const fix = fixes?.[item.id];
  if (!fix?.trocas?.length) return item;
  const next = {
    ...item,
    alternatives: (item.alternatives || []).map((a) => ({ ...a })),
  };
  for (const { campo, de, para } of fix.trocas) {
    if (campo === "context" || campo === "alternativesIntroduction") {
      const text = String(next[campo] || "");
      if (text.split(de).length !== 2) return item;
      next[campo] = text.replace(de, () => para);
    } else {
      const alt = next.alternatives.find((a) => a.letter === campo);
      if (!alt || alt.text !== de) return item;
      alt.text = para;
    }
  }
  return next;
}

// Símbolo guardado em código de uso privado, com troca inequívoca: a fonte
// Symbol põe o caractere em U+F000 + código (espaço, menos, igual, ≤, ∞, ≥,
// marcador) e U+F7BF é o "¿" de versalete da Adobe. "\uFFFD?" depois de uma
// aspa de abrir sem par é a aspa de fechar mal decodificada (OAB XXIV).
const SYMBOL = {
  "\uF020": " ",
  "\uF02D": "−",
  "\uF03D": "=",
  "\uF0A3": "≤",
  "\uF0A5": "∞",
  "\uF0B3": "≥",
  "\uF0B7": "•",
  "\uF7BF": "¿",
};
export function symbolText(text) {
  if (typeof text !== "string" || !/[\uF000-\uF8FF\uFFFD]/.test(text))
    return text;
  return text
    .replace(
      /[\uF020\uF02D\uF03D\uF0A3\uF0A5\uF0B3\uF0B7\uF7BF]/g,
      (c) => SYMBOL[c],
    )
    .replace(/\uFFFD\?/g, (m, at, all) => {
      const before = all.slice(0, at);
      const open = (before.match(/“/g) || []).length;
      const close = (before.match(/”/g) || []).length;
      return open > close ? "”" : m;
    });
}
export function fixSymbols(item) {
  const next = {
    ...item,
    context: symbolText(item.context),
    alternativesIntroduction: symbolText(item.alternativesIntroduction),
    alternatives: (item.alternatives || []).map((a) => ({
      ...a,
      text: symbolText(a.text),
    })),
  };
  return JSON.stringify(next) === JSON.stringify(item) ? item : next;
}

let correcoes = { questoes: {}, escondidas: {} };
let hasEnemImage = () => false;
let enemFigures = {};
export function buildBank(enem, sources) {
  const items = [
    ...enem
      .map(tagEnem)
      .map(fixArea)
      .map((q) => fixFigures(q, enemFigures, hasEnemImage))
      .map((q) => fillContext(q, enemFigures, hasEnemImage))
      .map((q) => localizeImages(q, hasEnemImage)),
    // Mesmas hashtags por palavra-chave do ENEM em todas as fontes.
    ...dedupeByText(sources.flatMap(pickSource)).map((q) => ({
      ...q,
      tags: [...new Set([...(q.tags || []), ...keywordTags(q)])],
    })),
  ];
  for (let i = 0; i < items.length; i++)
    items[i] = fixSymbols(fixFormulas(items[i], correcoes.questoes));
  for (const q of items) {
    q.level = levelOf(q);
    const reason = incompleteReason(q) || correcoes.escondidas?.[q.id];
    if (reason) q.incomplete = reason;
  }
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
  const enemDir = path.join(data, "media/enem");
  hasEnemImage = (name) => existsSync(path.join(enemDir, name));
  enemFigures = (await loadFigures()).questoes;
  correcoes = JSON.parse(
    await readFile(path.join(root, "scripts/correcoes/formulas.json"), "utf8"),
  );
  const bank = buildBank(enem, sources);
  const target = path.join(data, "bank.json");
  await writeFile(`${target}.tmp`, JSON.stringify(bank));
  await rename(`${target}.tmp`, target);
  const counts = {};
  for (const q of bank) counts[q.source] = (counts[q.source] || 0) + 1;
  const broken = bank.filter((q) => JSON.stringify(q).includes("broken-image"));
  console.log(
    JSON.stringify({
      total: bank.length,
      porFonte: counts,
      semFigura: broken.map((q) => q.id),
      areaCorrigida: enem.filter((q) => fixArea(q) !== q).length,
      incompletas: bank.filter((q) => q.incomplete).length,
    }),
  );
}
