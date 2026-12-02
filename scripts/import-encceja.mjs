// Transcrição literal de cadernos do INEP (ENCCEJA, ENADE, Revalida). O
// exame vem de `config.exame` (padrão: ENCCEJA).
// Licença do INEP: CC BY-ND 3.0, então o texto não pode ser alterado e exige
// atribuição. O resultado fica fora do Git (data/sources/) e não é carregado
// pelo app. Ver docs/FONTES-PUBLICAS-GOVERNO.md.
//
// Requer pdftotext (poppler-utils). Uso:
//   node scripts/import-encceja.mjs scripts/encceja/2022-em-ciencias-humanas.json
//   node scripts/import-encceja.mjs <config> --hashes   # imprime hashes para revisar
import { execFileSync } from "node:child_process";
import https from "node:https";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
export const lineHash = (line) => sha256(line.trim()).slice(0, 16);
const BARCODE = /^\*[A-Za-z0-9]+\*$/;
const HEADER = /^QUESTÃO (\d+)$/;
// Questão discursiva (ENADE/Revalida) não tem alternativas: encerra a questão
// anterior e é descartada.
const DISCURSIVE = /^QUESTÃO DISCURSIVA\b/;
// Fim de enunciado de apoio: referência bibliográfica ou de site.
const CREDIT_START =
  /^(?:[A-ZÀ-Ý][A-ZÀ-Ý'’-]+(?: [A-ZÀ-Ý][A-ZÀ-Ý'’-]+)*[,.] |Disponível em|Fonte:)|(?:Acesso em:|\((?:adaptado|fragmento)\)\.)/;

export const tokens = (text) =>
  text.normalize("NFC").split(/\s+/).filter(Boolean);

// Separa o texto extraído em questões; cada linha guarda a página de origem.
// Bancas fora do INEP numeram de outro jeito ("Questão 01", "01 -"): a config
// pode trocar o cabeçalho com `header` (regex com o número no grupo 1).
export function splitQuestions(pages, header = HEADER) {
  const questions = [];
  let current = null;
  for (const { page, text } of pages)
    for (const raw of text.split("\n")) {
      const line = raw.trimEnd();
      if (BARCODE.test(line.trim())) continue;
      const head = line.trim().match(header);
      if (DISCURSIVE.test(line.trim())) current = null;
      else if (head) {
        current = { number: Number(head[1]), page, lines: [] };
        questions.push(current);
      } else if (current) current.lines.push(line.trim());
    }
  return questions;
}

// As alternativas são os últimos marcadores A, B, C, D no início de linha.
// Procurar de trás para frente evita confundir "A distribuição..." no enunciado.
export function splitAlternatives(lines, letters = ["A", "B", "C", "D"]) {
  const starts = [];
  let cursor = lines.length;
  for (const letter of [...letters].reverse()) {
    let i = cursor - 1;
    while (i >= 0 && !lines[i].startsWith(`${letter} `)) i--;
    if (i < 0) throw new Error(`Alternativa ${letter} não encontrada.`);
    starts.unshift(i);
    cursor = i;
  }
  const alternatives = letters.map((letter, k) => {
    const block = lines.slice(starts[k], starts[k + 1] ?? lines.length);
    const text = block
      .join(" ")
      .slice(letter.length + 1)
      .trim();
    if (!text) throw new Error(`Alternativa ${letter} vazia.`);
    return { letter, text };
  });
  return { body: lines.slice(0, starts[0]), alternatives };
}

// Blocos separados por linha em branco viram parágrafos. Prosa é unida com
// espaço (só quebra de linha do diagramador); verso mantém as quebras.
// Itens de lista (•, ▪, –, I., II., a)) começam linha nova dentro do
// parágrafo (quebra de linha do Markdown); o texto não muda.
export const LIST_ITEM =
  /^(?:[•▪●◦–]\s|[IVX]{1,4}[.)]\s|[IVX]{1,4}\s[–-]\s|[a-e]\)\s)/;
export const joinProse = (lines) =>
  lines.reduce(
    (text, line, i) =>
      i === 0 ? line : text + (LIST_ITEM.test(line) ? "  \n" : " ") + line,
    "",
  );

// Revalida: alternativas curtas saem com as letras em linhas próprias antes
// dos textos ("A", "B", "C", "D", "texto A", ...). Com uma linha por
// alternativa, reemparelha letra e texto; só reordena, nenhum token muda.
export function pairBareLetters(lines, letters = ["A", "B", "C", "D"]) {
  const filled = lines.map((l, i) => [l, i]).filter(([l]) => l);
  for (let k = 0; k + letters.length <= filled.length; k++) {
    if (!letters.every((L, j) => filled[k + j][0] === L)) continue;
    const texts = filled.slice(k + letters.length);
    if (texts.length !== letters.length) return lines;
    return [
      ...lines.slice(0, filled[k][1]),
      ...letters.map((L, j) => `${L} ${texts[j][0]}`),
    ];
  }
  return lines;
}

export function toParagraphs(lines, { verse = false, titleLines = 0 } = {}) {
  // titleLines: as N primeiras linhas não vazias formam um parágrafo próprio
  // (título, ou texto de apoio colado ao comando). Conta-se no corpo inteiro,
  // então a separação cai na mesma linha com ou sem as quebras do bbox.
  if (titleLines) {
    let seen = 0;
    const at = lines.findIndex((l) => l && ++seen === titleLines);
    if (at >= 0 && lines[at + 1])
      lines = [...lines.slice(0, at + 1), "", ...lines.slice(at + 1)];
  }
  const blocks = [];
  let block = [];
  for (const line of [...lines, ""]) {
    if (line) block.push(line);
    else if (block.length) {
      blocks.push(block);
      block = [];
    }
  }
  const paragraphs = [];
  blocks.forEach((lines, b) => {
    const command = b === blocks.length - 1;
    const creditAt = command
      ? -1
      : lines.findIndex((l) => CREDIT_START.test(l));
    const main = creditAt >= 0 ? lines.slice(0, creditAt) : lines;
    const credit = creditAt >= 0 ? lines.slice(creditAt) : [];
    // O comando da questão é sempre prosa, mesmo depois de um poema.
    if (main.length)
      paragraphs.push({
        kind: "text",
        text: verse && !command ? main.join("  \n") : joinProse(main),
      });
    if (credit.length)
      paragraphs.push({ kind: "credit", text: credit.join(" ") });
  });
  return paragraphs;
}

// Gabarito em grade (ENADE: linha de números, linha de letras; Revalida:
// "Questão 1 2 ..." / "Gabarito B A ..."). "-", "*", "X" e ANULAD* = anulada.
const ANNULLED = /^(?:-|–|—|\u0336|\*|X|ANULAD[AO])$/i;
export function parseGabaritoGrid(text) {
  const answers = {};
  const rows = text
    .split("\n")
    .map((l) =>
      l
        .trim()
        .replace(/^(Questão|Gabarito)\s+/i, "")
        .split(/\s+/),
    )
    .filter((t) => t[0]);
  for (let i = 0; i + 1 < rows.length; i++) {
    const nums = rows[i];
    if (!nums.every((t) => /^\d{1,3}$/.test(t))) continue;
    const letters = rows[i + 1];
    if (letters.length !== nums.length) continue;
    if (!letters.every((t) => /^[A-E]$/.test(t) || ANNULLED.test(t))) continue;
    nums.forEach((n, k) => {
      answers[Number(n)] = /^[A-E]$/.test(letters[k]) ? letters[k] : null;
    });
    i++;
  }
  if (!Object.keys(answers).length) throw new Error("Gabarito vazio.");
  return answers;
}

export function parseGabarito(text) {
  const answers = {};
  for (const m of text.matchAll(/^\s*(\d{1,3})\s+([A-E]|\*|X|Anulada)\s*$/gim))
    answers[Number(m[1])] = /^[A-E]$/.test(m[2]) ? m[2] : null;
  if (!Object.keys(answers).length) throw new Error("Gabarito vazio.");
  return answers;
}

// Fidelidade: a transcrição tem exatamente os tokens da fonte, na mesma ordem.
// Só espaços e quebras de linha podem mudar.
export function fidelity(transcribed, sourceLines) {
  const got = tokens(transcribed);
  const expected = tokens(sourceLines.join("\n"));
  const length = Math.max(got.length, expected.length);
  for (let i = 0; i < length; i++)
    if (got[i] !== expected[i])
      return { ok: false, at: i, got: got[i], expected: expected[i] };
  return { ok: true, tokens: got.length };
}

// Conferência independente: o trecho aparece na página com os mesmos
// caracteres, na mesma ordem. Espaços são ignorados porque o modo -raw do
// pdftotext cola palavras em linhas de espaçamento apertado.
const squash = (text) => text.normalize("NFC").replace(/\s+/g, "");
export const containsRun = (haystack, needle) =>
  squash(haystack).includes(squash(needle));

export const ENCCEJA = {
  nome: "ENCCEJA",
  source: "inep-encceja",
  kind: "certificacao",
  curso: null,
};
export const exame = (config) => ({ ...ENCCEJA, ...config.exame });

// Faixas de questões com outra disciplina (ex.: Formação Geral do ENADE,
// comum a todos os cursos): [{ "de": 1, "ate": 15, "discipline": "formacao-geral" }].
export function disciplineFor(config, number) {
  const range = (config.faixas || []).find(
    (f) => number >= f.de && number <= f.ate,
  );
  return range
    ? { discipline: range.discipline, curso: range.curso ?? null }
    : { discipline: config.discipline, curso: undefined };
}

// Prova sem licença aberta (exame.restricted): entra por decisão do autor,
// marcada como restrita e com atribuição à banca. Ver docs/FONTES-RESTRITAS.md.
export function rightsFor(ex, config, number, paragraphs) {
  const thirdPartyExcerpts = paragraphs
    .filter((p) => p.kind === "credit")
    .map((p) => ({ credito: p.text }));
  const ref = `${ex.nome} ${config.edicao}, ${config.caderno.nome}, questão ${number}. ${config.caderno.url}`;
  if (ex.restricted)
    return {
      restricted: true,
      owner: ex.banca,
      basis: "sem-licenca:decisao-do-autor",
      attribution: `${ex.banca}${ex.orgao ? ` / ${ex.orgao}` : ""}. ${ref}`,
      thirdPartyExcerpts,
    };
  return {
    basis: "licenca:CC-BY-ND-3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-nd/3.0/deed.pt_BR",
    attribution: `INEP. ${ref}`,
    // Material de terceiros não é coberto pela licença do INEP.
    thirdPartyExcerpts,
  };
}

export function buildQuestion(raw, { config, answers, retrievedAt }) {
  const faixa = disciplineFor(config, raw.number);
  const ex = {
    ...exame(config),
    ...(faixa.curso !== undefined && { curso: faixa.curso }),
  };
  const review = config.questions?.[raw.number] || {};
  // Cada hash listado remove uma linha; rótulo repetido na figura (ex.: "N"
  // duas vezes) entra repetido na lista.
  const pending = new Map();
  for (const h of review.dropLineHashes || [])
    pending.set(h, (pending.get(h) || 0) + 1);
  const lines = raw.lines.filter((l) => {
    const h = l && lineHash(l);
    if (!h || !pending.get(h)) return true;
    pending.set(h, pending.get(h) - 1);
    return false;
  });
  const dropped = raw.lines.length - lines.length;
  const expectedDrop = (review.dropLineHashes || []).length;
  if (dropped !== expectedDrop)
    throw new Error(
      `Questão ${raw.number}: ${dropped} linhas de figura removidas, esperado ${expectedDrop}.`,
    );
  // A conferência de literalidade usa as linhas já reemparelhadas (mesmos
  // tokens, ordem de leitura do caderno).
  // Hífen real no fim da linha: junta depois de tirar as linhas de figura, para
  // os hashes de dropLineHashes continuarem valendo.
  const joined = joinHyphenated(lines.join("\n")).split("\n");
  const paired = pairBareLetters(joined, config.letters);
  const { body, alternatives } = splitAlternatives(paired, config.letters);
  const paragraphs = toParagraphs(body, {
    verse: review.verse,
    titleLines: review.titleLines,
  });
  const intro = paragraphs.at(-1);
  if (!intro || intro.kind !== "text")
    throw new Error(
      `Questão ${raw.number}: comando da questão não encontrado.`,
    );
  const context = paragraphs.slice(0, -1);
  const answer = answers[raw.number];
  const transcribed = [
    ...paragraphs.map((p) => p.text),
    ...alternatives.flatMap((a) => [a.letter, a.text]),
  ].join("\n");
  const check = fidelity(transcribed, paired);
  if (!check.ok)
    throw new Error(
      `Questão ${raw.number} não é literal no token ${check.at}: "${check.got}" ≠ "${check.expected}".`,
    );
  const warnings = [];
  // figures: recortes do PDF (pontos, origem no canto superior esquerdo) que
  // são reproduzidos como imagem. Figura de terceiros (figureThirdParty) não é
  // coberta pela licença do INEP: a questão fica fora do acervo.
  const figures = (review.figures || []).map((box, k) => ({
    ...box,
    page: box.page ?? raw.page,
    url: `/media/${ex.source.replace(/^inep-/, "")}/${config.idPrefix}-${raw.number}-${k + 1}.png`,
  }));
  if (review.figure && !figures.length)
    warnings.push(
      `Questão com figura não reproduzida. Consulte o caderno oficial, p. ${raw.page}.`,
    );
  if (answer === undefined)
    warnings.push("Questão ausente do gabarito oficial.");
  if (answer === null) warnings.push("Questão anulada no gabarito oficial.");
  const pdfUrl = `${config.caderno.url}#page=${raw.page}`;
  return {
    id: `${config.idPrefix}-${raw.number}`,
    title: `Questão ${raw.number} - ${ex.nome} ${config.edicao}`,
    year: config.edicao,
    index: raw.number,
    discipline: faixa.discipline,
    context: context.map((p) => p.text).join("\n\n"),
    alternativesIntroduction: intro.text,
    alternatives: alternatives.map((a) => ({
      ...a,
      file: null,
      isCorrect: a.letter === answer,
    })),
    files: figures.map((f) => f.url),
    figures,
    tags: [faixa.discipline, ex.nome.toLowerCase()],
    sourceUrl: pdfUrl,
    language: null,
    qualityWarnings: warnings,
    source: ex.source,
    exam: {
      kind: ex.kind,
      banca: ex.banca ?? "INEP",
      orgao:
        ex.orgao ??
        "Instituto Nacional de Estudos e Pesquisas Educacionais Anísio Teixeira",
      nome: ex.nome,
      edicao: config.edicao,
      aplicacao: config.aplicacao,
      nivel: config.nivel,
      caderno: config.caderno.nome,
      curso: ex.curso,
      cargo: config.cargo ?? null,
    },
    number: raw.number,
    answer: {
      letter: answer ?? null,
      annulled: answer === null,
      kind: "definitivo",
    },
    status: review.skip
      ? "excluida"
      : review.figureThirdParty
        ? "figura-de-terceiros"
        : review.figure && !figures.length
          ? "requer-figura"
          : "revisado",
    statusReason: review.skip || review.figureThirdParty || null,
    provenance: {
      pdfUrl,
      page: raw.page,
      cadernoSha256: config.caderno.sha256,
      gabaritoUrl: config.gabarito.url,
      gabaritoSha256: config.gabarito.sha256,
      retrievedAt,
      method: "pdftotext-por-coluna+fidelidade-de-tokens+revisao-manual",
      textSha256: sha256(tokens(transcribed).join(" ")),
    },
    rights: rightsFor(ex, config, raw.number, paragraphs),
  };
}

// "-remove-hyphens soft": só remove o hífen discricionário (quebra silábica
// do diagramador). O padrão do poppler ("all") apagava também o hífen real de
// palavra composta ou URL no fim da linha ("pronto-socorro" → "prontosocorro").
function pdftotext(file, args) {
  return execFileSync(
    "pdftotext",
    [
      "-remove-hyphens",
      process.env.PDFTOTEXT_HYPHENS || "soft",
      ...args,
      file,
      "-",
    ],
    {
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
    },
  );
}

export function skippedQuestion(raw, config) {
  return {
    id: `${config.idPrefix}-${raw.number}`,
    number: raw.number,
    index: raw.number,
    status: "excluida",
    statusReason: config.questions[raw.number].skip,
    figures: [],
    provenance: { page: raw.page, textSha256: null },
  };
}

// Recorta a figura da página em PNG (150 dpi). Coordenadas em pontos do PDF.
export function renderFigure(file, { page, x, y, w, h }, target) {
  const k = 150 / 72;
  const px = (v) => String(Math.round(v * k));
  execFileSync("pdftoppm", [
    "-png",
    "-r",
    "150",
    "-f",
    String(page),
    "-l",
    String(page),
    "-x",
    px(x),
    "-y",
    px(y),
    "-W",
    px(w),
    "-H",
    px(h),
    "-singlefile",
    file,
    target.replace(/\.png$/, ""),
  ]);
}

// O modo texto do pdftotext não marca a separação entre parágrafos e
// estrofes. O -bbox-layout traz cada bloco com sua posição: há quebra quando o
// vão até o bloco anterior passa do limiar da coluna, max(PARAGRAPH_GAP,
// 1,6 × vão típico entre linhas + 1). O vão típico é a mediana da entrelinha
// dentro dos blocos; ele se adapta a cadernos de entrelinha mais folgada
// (Revalida), onde cada linha vira um bloco.
export const PARAGRAPH_GAP = 3;
const entity = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unescape = (t) =>
  t.replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => entity[e]);
const median = (v) => {
  const s = [...v].sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : 0;
};

// Linhas do -bbox-layout, marcando as que abrem parágrafo. O -bbox-layout
// ignora o recorte (-x/-y/-W/-H) e devolve a página inteira, então só entram
// as palavras que tocam `box`.
export function bboxLines(xml, box) {
  const inside = (x0, y0, x1, y1) =>
    !box ||
    (x1 > box.x && x0 < box.x + box.w && y1 > box.y && y0 < box.y + box.h);
  const lines = [];
  let blockStart = false;
  let line = null;
  for (const m of xml.matchAll(
    /<block[^>]*>|<line[^>]*>|<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g,
  )) {
    if (m[0].startsWith("<block")) {
      blockStart = true;
      line = null;
    } else if (m[0].startsWith("<line")) line = null;
    else {
      const [x0, y0, x1, y1] = m.slice(1, 5).map(Number);
      if (!inside(x0, y0, x1, y1)) continue;
      if (!line) {
        line = { words: [], top: y0, bottom: y1, blockStart };
        blockStart = false;
        lines.push(line);
      }
      line.words.push(unescape(m[5]).normalize("NFC"));
      line.top = Math.min(line.top, y0);
      line.bottom = Math.max(line.bottom, y1);
    }
  }
  // Vão típico = entrelinha dentro de um mesmo bloco; se os blocos têm uma
  // linha só (Revalida), usa todos os vãos.
  const gaps = lines.slice(1).map((l, i) => ({
    g: l.top - lines[i].bottom,
    inner: !l.blockStart,
  }));
  const usable = gaps.filter(({ g }) => g > -5 && g < 20);
  const inner = usable.filter((x) => x.inner);
  const typical = Math.max(
    0,
    median((inner.length >= 3 ? inner : usable).map((x) => x.g)),
  );
  const limit = Math.max(PARAGRAPH_GAP, 1.6 * typical + 1);
  // O vão de um bloco é medido até o fundo mais baixo já visto, para palavra
  // solta de linha justificada (bloco próprio, vão negativo) não contar.
  let lowest = null;
  return lines.map((l) => {
    const breakBefore =
      l.blockStart && lowest !== null && l.top - lowest > limit;
    lowest = Math.max(lowest ?? l.bottom, l.bottom);
    return { key: l.words.join(" "), breakBefore };
  });
}

// Insere linha em branco antes das linhas que abrem parágrafo. Só acrescenta
// quebras, nunca muda palavra nem ordem. Cada linha do texto é casada com a
// linha do bbox de mesmo conteúdo (a ordem das duas extrações pode diferir).
export function withParagraphBreaks(text, lines) {
  const queue = new Map();
  for (const l of lines) {
    if (!queue.has(l.key)) queue.set(l.key, []);
    queue.get(l.key).push(l.breakBefore);
  }
  const out = [];
  for (const line of text.split("\n")) {
    const key = tokens(line).join(" ");
    const breakBefore = key && queue.get(key)?.shift();
    if (breakBefore && out.length && out.at(-1).trim() !== "") out.push("");
    out.push(line);
  }
  return out.join("\n");
}

// Linha que termina em hífen real ("pronto-") recebe a primeira palavra da
// linha seguinte, sem espaço ("pronto-socorro"). Só junta tokens; não troca
// nem remove caractere.
export function joinHyphenated(text) {
  const lines = text.split("\n");
  for (let i = 0; i < lines.length - 1; i++) {
    if (!/[\p{L}\p{N}/.]-$/u.test(lines[i].trimEnd())) continue;
    const next = lines[i + 1].trimStart();
    if (!next) continue;
    const [first, ...rest] = next.split(/\s+/);
    if (process.env.DEBUG_JOINS)
      console.error(`JOIN ${lines[i].trimEnd().split(/\s+/).pop()}${first}`);
    lines[i] = lines[i].trimEnd() + first;
    lines[i + 1] = rest.join(" ");
  }
  return lines.join("\n");
}

export function extractPages(file, config) {
  const { top, height, width, columnSplit } = config.crop;
  const pages = [];
  for (const [page, mode] of Object.entries(config.layout)) {
    const p = ["-f", page, "-l", page];
    const boxes =
      mode === "duas-colunas"
        ? [
            [0, columnSplit],
            [columnSplit, width - columnSplit],
          ]
        : [[0, width]];
    for (const [x, w] of boxes) {
      const args = [...p, "-x", x, "-y", top, "-W", w, "-H", height].map(
        String,
      );
      pages.push({
        page: Number(page),
        text: withParagraphBreaks(
          pdftotext(file, args),
          bboxLines(pdftotext(file, ["-bbox-layout", ...args]), {
            x,
            y: top,
            w,
            h: height,
          }),
        ),
      });
    }
  }
  return pages;
}

// download.inep.gov.br não envia o certificado intermediário, e o Node recusa
// a cadeia. A integridade vem do SHA-256 fixado na configuração revisada:
// qualquer byte diferente interrompe a importação.
function get(url) {
  return new Promise((resolve, reject) => {
    const request = https.get(
      url,
      { rejectUnauthorized: false, timeout: 180000 },
      (response) => {
        if (response.statusCode !== 200) {
          response.resume();
          return reject(new Error(`HTTP ${response.statusCode}: ${url}`));
        }
        const chunks = [];
        response.on("data", (c) => chunks.push(c));
        response.on("end", () => resolve(Buffer.concat(chunks)));
        response.on("error", reject);
      },
    );
    request.on("timeout", () =>
      request.destroy(new Error(`Tempo esgotado: ${url}`)),
    );
    request.on("error", reject);
  });
}

async function download(url, expected) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const bytes = await get(url);
      const digest = sha256(bytes);
      if (digest !== expected)
        throw new Error(
          `SHA-256 diferente do revisado para ${url}: ${digest}. O INEP pode ter trocado o arquivo; revise de novo.`,
        );
      return bytes;
    } catch (error) {
      if (attempt === 3 || /SHA-256/.test(error.message)) throw error;
      await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const configPaths = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  if (!configPaths.length)
    throw new Error("Informe o arquivo de configuração da edição.");
  const printHashes = process.argv.includes("--hashes");
  for (const configPath of configPaths) {
    const config = JSON.parse(await readFile(configPath, "utf8"));
    const tmp = path.join(root, "data/sources/.tmp");
    await mkdir(tmp, { recursive: true });
    const retrievedAt = new Date().toISOString();
    const files = {};
    for (const key of ["caderno", "gabarito"]) {
      files[key] = path.join(tmp, `${config.idPrefix}-${key}.pdf`);
      await writeFile(
        files[key],
        await download(config[key].url, config[key].sha256),
      );
    }
    const gabaritoText = pdftotext(files.gabarito, ["-layout"]);
    const answers =
      config.gabarito.formato === "grade"
        ? parseGabaritoGrid(gabaritoText)
        : parseGabarito(gabaritoText);
    const raws = splitQuestions(
      extractPages(files.caderno, config),
      config.header ? new RegExp(config.header) : undefined,
    );
    const expected = config.expectedNumbers;
    const numbers = raws.map((q) => q.number);
    if (
      JSON.stringify(numbers) !==
      JSON.stringify(
        Array.from(
          { length: expected[1] - expected[0] + 1 },
          (_, i) => expected[0] + i,
        ),
      )
    )
      throw new Error(
        `Questões fora de ordem ou faltando: ${numbers.join(",")}`,
      );
    // Questão com skip fica fora do acervo sem passar pelas conferências
    // (é justamente a que a extração não representa fielmente).
    const items = raws.map((raw) =>
      config.questions?.[raw.number]?.skip
        ? skippedQuestion(raw, config)
        : buildQuestion(raw, { config, answers, retrievedAt }),
    );
    // Conferência independente: cada trecho precisa existir na extração da
    // página inteira em modo -raw, sem recorte de coluna.
    for (const item of items) {
      if (item.status === "excluida") continue;
      const page = pdftotext(files.caderno, [
        "-raw",
        "-f",
        String(item.provenance.page),
        "-l",
        // Questão pode continuar na página seguinte.
        String(item.provenance.page + 1),
      ]);
      const parts = [
        ...item.context.split("\n\n"),
        item.alternativesIntroduction,
        ...item.alternatives.map((a) => a.text),
      ];
      for (const part of parts)
        if (!containsRun(page, part))
          throw new Error(
            `Questão ${item.number}: trecho não confere com a página inteira: "${part.slice(0, 60)}…"`,
          );
    }
    if (printHashes) {
      // Arquivo de revisão: texto extraído de cada questão, para conferir
      // contra a página renderizada antes de gravar reviewedSha256.
      await writeFile(
        path.join(tmp, `${config.idPrefix}-review.json`),
        JSON.stringify(items, null, 2),
      );
      for (const item of items)
        console.log(item.number, item.status, item.provenance.textSha256);
      continue;
    }
    for (const item of items) {
      if (item.status === "excluida") continue;
      const reviewed = config.questions?.[item.number]?.reviewedSha256;
      if (reviewed !== item.provenance.textSha256)
        throw new Error(
          `Questão ${item.number}: texto difere do revisado (${reviewed || "sem revisão"}). Revise contra o PDF e atualize reviewedSha256.`,
        );
    }
    for (const item of items)
      for (const f of item.status === "revisado" ? item.figures : []) {
        await mkdir(path.dirname(path.join(root, "data", f.url)), {
          recursive: true,
        });
        renderFigure(files.caderno, f, path.join(root, "data", f.url));
      }
    const output = {
      source: exame(config).source,
      edicao: config.edicao,
      caderno: config.caderno,
      gabarito: config.gabarito,
      retrievedAt,
      license: "CC BY-ND 3.0 (rodapé do portal do INEP, gov.br)",
      count: items.length,
      revisadas: items.filter((i) => i.status === "revisado").length,
      requerFigura: items
        .filter((i) => i.status === "requer-figura")
        .map((i) => i.number),
      foraDoAcervo: items
        .filter((i) => i.status !== "revisado")
        .map((i) => ({
          numero: i.number,
          status: i.status,
          motivo: i.statusReason,
        })),
      items,
    };
    const target = path.join(root, "data/sources", `${config.idPrefix}.json`);
    await writeFile(`${target}.tmp`, JSON.stringify(output, null, 2));
    await rename(`${target}.tmp`, target);
    const { items: _, ...summary } = output;
    console.log(JSON.stringify(summary, null, 2));
  }
}
