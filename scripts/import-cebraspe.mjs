// Importa cadernos de itens certo/errado do Cebraspe (INSS, PF, PRF,
// tribunais...). Prova sem licença aberta: entra por decisão do autor, com
// rights.restricted (docs/FONTES-RESTRITAS.md e docs/ROADMAP-ACERVO.md).
//
// Cada item vira uma questão com duas alternativas (C = Certo, E = Errado). O
// texto de apoio e o comando ("Julgue os itens...") que antecedem um grupo de
// itens vão para `context` de cada item do grupo.
//
// Requer pdftotext (poppler-utils). Baixa com scripts/fetch-oficial.mjs.
//   node scripts/import-cebraspe.mjs scripts/concursos/cebraspe/inss-2022-cb.json
//   node scripts/import-cebraspe.mjs <config> --review   # imprime itens e grupos
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { fetchOficial } from "./fetch-oficial.mjs";
import { margemNoRecorte } from "./varredura-cebraspe.mjs";
import {
  tokens,
  joinHyphenated,
  disciplineFor,
  forDisplay,
  renderCrops,
  IMAGE_ONLY_WARNING,
} from "./import-encceja.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

// Texto de uma coluna da página, preservando o recuo (-layout). Coordenadas em
// pontos do PDF.
function columnText(file, page, { x, y, w, h }) {
  return execFileSync(
    "pdftotext",
    [
      "-layout",
      "-f",
      String(page),
      "-l",
      String(page),
      "-x",
      String(x),
      "-y",
      String(y),
      "-W",
      String(w),
      "-H",
      String(h),
      "-r",
      "72",
      file,
      "-",
    ],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
}

const indentOf = (line) => line.match(/^ */)[0].length;
// Linha inteira de crédito de figura, como o Cebraspe escreve sob a imagem.
const CREDITO_DE_FIGURA = /^Internet:\s*<[^>]+>(?:\s*\([^)]*\))?\.?$/;
// Marcador de diagramação do Cebraspe, invisível na página (texto branco no
// fim do texto de apoio): não é prova e não entra no texto nem na fidelidade.
export const MARCADOR_OCULTO = /[ \t]*!?FimDoTexto!?/g;

// Separa as linhas de uma coluna em blocos de contexto e itens. Um item começa
// com o PRÓXIMO número esperado; suas linhas seguintes são recuadas. Linha
// rente à margem que não é item abre (ou continua) um bloco de contexto.
// `contextStarts` (regex, da revisão): linha que abre texto de apoio novo mesmo
// recuada como continuação de item (ex.: 1º parágrafo de situação hipotética).
// `numeroSozinho` (opt-in): o número esperado sozinho na linha também abre o
// item (caderno que põe o número acima de uma planilha ou figura).
// `numeracaoDeLinha` (opt-in): texto com a numeração de linha na margem (PC-DF
// 2019). O número de linha que coincide com o item esperado não abre item
// enquanto o texto não chegou ao comando ("julgue"/"judge"); o contexto guarda
// as linhas cruas (`raw`) para `stripLineNumbers`.
// `fonteEmBloco` (padrão; `false` desliga): a referência do texto de apoio
// (linhas alinhadas à direita, recuo >= 12) em várias linhas fica num parágrafo
// só, e a linha na margem que vem depois dela (o comando) abre parágrafo. Sem
// isso a referência saía partida e com o comando colado (PF 2018 e os demais).
// `continuaParagrafo` / `abreParagrafo` (expressões do lote): linha do texto de
// apoio que segue no parágrafo anterior (título centralizado em duas linhas,
// PF 2021 papiloscopista) ou que abre parágrafo mesmo rente à margem (premissas
// "P2:", "P3:", "C:" uma por linha e o comando depois delas, PF 2021).
// Crédito de figura ("Internet: <...>", alinhado à direita) logo depois de um
// item não é do item: abre o contexto do grupo seguinte, onde está a figura.
export function splitItems(
  columns,
  { first, last },
  contextStarts = [],
  {
    numeroSozinho = false,
    numeracaoDeLinha = false,
    fonteEmBloco = true,
    continuaParagrafo = [],
    abreParagrafo = [],
  } = {},
) {
  const out = []; // { kind: "context" | "item", number?, lines, page }
  let expected = first;
  let current = null;
  let itemIndent = null;
  // Largura do corpo do caderno (em caracteres do -layout, sem contar o
  // espaçamento da linha justificada): a referência vem em corpo menor e
  // alinhada à direita, então a linha dela passa da largura das de texto.
  const largura = (l) => indentOf(l) + l.trim().replace(/\s+/g, " ").length;
  const p90 = (ns) =>
    ns.length ? ns.sort((a, b) => a - b)[Math.floor((ns.length - 1) * 0.9)] : 0;
  const corpoDe = (text) => {
    const ls = text.split("\n").filter((l) => l.trim());
    const m = Math.min(...ls.map(indentOf));
    return ls.filter((l) => indentOf(l) - m <= 1).map((l) => largura(l) - m);
  };
  // Coluna só de versos (linhas curtas) usa a largura do caderno; página em
  // largura total usa a dela.
  const larguraDoCaderno = p90(columns.flatMap(({ text }) => corpoDe(text)));
  for (const { page, text } of columns) {
    const lines = text.split("\n").filter((l) => l.trim());
    if (!lines.length) continue;
    const margin = Math.min(...lines.map(indentOf));
    const larguraDoCorpo = Math.max(larguraDoCaderno, p90(corpoDe(text)));
    for (const raw of lines) {
      const line = raw.trimEnd();
      const trimmed = line.trim();
      const m =
        trimmed.match(/^(\d{1,3})\s+(\S.*)$/) ||
        (numeroSozinho && trimmed.match(/^(\d{1,3})()$/));
      // Item que abre um grupo vem depois do comando ("julgue os itens..."):
      // "1 voto." no meio do texto de apoio não é item. Com numeracaoDeLinha,
      // só o texto numerado (título "Texto ..." ou linhas com número) espera
      // o comando; situação hipotética sem número ("Nessa situação
      // hipotética,") abre itens sem "julgue" (PF 2018).
      const textoNumerado =
        current?.kind === "context" &&
        (/^Texto \S/.test(current.lines[0]) ||
          (numeracaoDeLinha && current.raw?.some((l) => LINE_NUMBER.test(l))));
      const afterCommand =
        current?.kind !== "context" ||
        !textoNumerado ||
        /julg|judge/i.test(current.lines.join(" "));
      // Com numeracaoDeLinha, contextStarts vence o número: a 1ª linha do texto
      // ("1     Imagine uma operação...") traz o número de linha 1.
      const abreTexto =
        numeracaoDeLinha && contextStarts.some((re) => re.test(trimmed));
      if (
        m &&
        Number(m[1]) === expected &&
        expected <= last &&
        afterCommand &&
        !abreTexto
      ) {
        current = {
          kind: "item",
          number: expected,
          lines: m[2] ? [m[2]] : [],
          page,
        };
        out.push(current);
        itemIndent = indentOf(line);
        expected++;
        continue;
      }
      const rel = indentOf(line) - margin;
      if (contextStarts.some((re) => re.test(trimmed))) {
        current = { kind: "context", lines: [trimmed], raw: [line], page, rel };
        out.push(current);
        continue;
      }
      const atMargin = rel <= 1;
      const continuesItem =
        current?.kind === "item" && indentOf(line) > (itemIndent ?? margin) + 1;
      // Linha de referência: passa da largura do corpo (mesmo começando na
      // margem, quando ocupa a coluna toda) ou tem recuo >= 12.
      const larga = largura(line) - margin > larguraDoCorpo + 15;
      const fonte =
        fonteEmBloco && (larga || rel >= 12) && /[\p{L}\d]/u.test(trimmed);
      const novoContexto = () => {
        current = {
          kind: "context",
          lines: [trimmed],
          raw: [line],
          page,
          rel,
          fonte,
        };
        out.push(current);
      };
      if (
        current?.kind === "item" &&
        rel >= 12 &&
        CREDITO_DE_FIGURA.test(trimmed)
      ) {
        novoContexto();
      } else if (current?.kind === "item" && continuesItem) {
        current.lines.push(trimmed);
      } else if (current?.kind === "context") {
        // Recuo de primeira linha = parágrafo novo (linha vazia marca a
        // quebra). A referência é um parágrafo só: as linhas dela se juntam,
        // e a linha de texto que vem depois (o comando) abre outro.
        // Linha curta alinhada é linha de tabela ("1  1" / "2  3"), não de
        // referência: cada uma segue no seu parágrafo.
        const alinhada =
          rel >= 12 &&
          Math.abs(rel - current.rel) <= 2 &&
          trimmed.replace(/\s+/g, " ").length >= 20;
        const continuaFonte =
          fonteEmBloco && ((larga && current.fonte) || alinhada);
        const abre = continuaParagrafo.some((re) => re.test(trimmed))
          ? false
          : abreParagrafo.some((re) => re.test(trimmed)) ||
            (atMargin
              ? fonteEmBloco && (larga ? !current.fonte : current.fonte)
              : rel >= 4 && !continuaFonte);
        if (abre) current.lines.push("");
        current.lines.push(trimmed);
        current.raw.push(line);
        current.rel = rel;
        current.fonte = fonte;
      } else novoContexto();
    }
  }
  return out;
}

// Gabarito definitivo do Cebraspe: pares de linhas "Item ..." / "Gabarito ...".
// C ou E; X (ou "*") = item anulado.
export function parseGabaritoCE(text) {
  const answers = {};
  const rows = text.split("\n").map((l) => l.trim().split(/\s+/));
  for (let i = 0; i + 1 < rows.length; i++) {
    if (rows[i][0] !== "Item" || rows[i + 1][0] !== "Gabarito") continue;
    const nums = rows[i].slice(1);
    const vals = rows[i + 1].slice(1);
    nums.forEach((n, k) => {
      if (!/^\d+$/.test(n) || n === "0") return;
      const v = vals[k];
      if (v === "C" || v === "E") answers[Number(n)] = v;
      else if (v === "X" || v === "*") answers[Number(n)] = null;
    });
  }
  return answers;
}

const CE = [
  { letter: "C", text: "Certo" },
  { letter: "E", text: "Errado" },
];

// Comando de um grupo de itens ("Julgue os itens...", "Considerando o texto...").
const COMMAND =
  /^(?:Julgue|Considerando|Com (?:base|relação|referência)|Em relação|A respeito|Acerca|No que|Tendo|De acordo|A partir|Quanto|Ainda|Mantendo|Judge|Based on)/;

// Texto de apoio rotulado ("Texto CB1A1-I") sem o comando que vem colado nele.
export function labeledTexts(blocks) {
  const texts = {};
  for (const b of blocks) {
    const m =
      b.kind === "context" && b.lines[0].match(/^Texto? (\S+)$|^Texto? (\S+) /);
    if (!m) continue;
    let end = b.lines.length;
    for (let i = b.lines.length - 1; i > 0; i--)
      if (COMMAND.test(b.lines[i])) {
        end = i;
        break;
      }
    texts[(m[1] || m[2]).toUpperCase()] = b.lines.slice(0, end);
  }
  return texts;
}

// Grupo de itens cujo comando cita um texto rotulado de outro bloco ("do
// texto CB1A1-I") recebe esse texto antes do comando. Em língua inglesa o
// rótulo é "Text CG2A2" e o comando cita "in text CG2A2".
export function withCitedText(context, texts) {
  if (/^Texto? \S/.test(context[0] || "")) return context;
  const m = context
    .join(" ")
    .match(/\btexto?\s+([A-Z0-9]+[A-Z0-9-]*[A-Z0-9])/i);
  const cited = m && texts[m[1].toUpperCase()];
  return cited ? [...cited, ...context] : context;
}

export function buildItems(
  blocks,
  { config, answers, retrievedAt, hashes, file, mediaRoot },
) {
  const ex = config.exame;
  const items = [];
  const texts = labeledTexts(blocks);
  let context = [];
  let contextOpen = true; // contexto novo depois de um item
  for (const b of blocks) {
    if (b.kind === "context") {
      if (!contextOpen) context = [];
      // blocoEmParagrafo (padrão; `false` desliga): bloco de contexto que
      // continua o anterior (aberto por contextStarts, ex.: o comando depois
      // da referência do texto) começa em parágrafo novo.
      else if (config.blocoEmParagrafo !== false && context.length)
        context.push("");
      context.push(...b.lines);
      contextOpen = true;
      continue;
    }
    contextOpen = false;
    const n = b.number;
    const review = config.questions?.[n] || {};
    const faixa = disciplineFor(config, n);
    const answer = answers[n];
    // linhaR: a fonte do caderno guarda o "ℓ" cursivo de "(ℓ.7)" como "R" na
    // camada de texto (PF 2018). Só troca "R." seguido de número de linha.
    // Fonte Symbol: a camada de texto guarda o marcador de lista, o espaço e
    // o sinal de menos em código de uso privado (U+F0B7, U+F020, U+F02D), que
    // a tela mostra como quadrado. Conferidos contra o caderno (TCE-RN e
    // TCE-RS 2025).
    // Aspas simples: alguns cadernos de 2025 guardam ‘ e ’ como U+201E e
    // U+201F na camada de texto ("electorates‟ interests", "„them‟").
    // Conferidos contra o caderno (TCU 2025 AUFC e Telebras 2025).
    const symbol = (t) =>
      t
        .replace(/\uF0B7/g, "•")
        .replace(/\uF020/g, " ")
        .replace(/\uF02D/g, "−")
        .replace(/\u201E/g, "‘")
        .replace(/\u201F/g, "’");
    const glyphs = (t) =>
      symbol(
        config.linhaR ? t.replace(/(?<![\p{L}\d])R\.(?= ?\d)/gu, "ℓ.") : t,
      );
    const flat = (lines) =>
      glyphs(joinHyphenated(lines.join("\n")))
        .split(/\n\s*\n/)
        .map((p) => p.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join("\n\n");
    // imageOnly: o texto de apoio e o item entram como recorte do caderno
    // (fórmula, tabela, figura); C/E e gabarito continuam como estão.
    const crops =
      review.imageOnly &&
      renderCrops(
        file,
        Array.isArray(review.imageOnly)
          ? review.imageOnly
          : (review.imageOnly.recortes ?? [review.imageOnly]),
        {
          dir: path.join(mediaRoot, "restritas", ex.source),
          mediaDir: `restritas/${ex.source}`,
          prefix: `${config.idPrefix}-${n}`,
          page: b.page,
        },
      );
    // Recorte não pode trazer cabeçalho, rodapé ou tarja de bloco da página
    // (PF 2018: barra do rodapé e tarja "Bloco III" dentro da caixa). Faixa
    // que é da prova (linha de cabeçalho de tabela sombreada, legenda de
    // figura) passa com imageOnly.margemConferida: true, depois de olhada.
    if (crops && !review.imageOnly.margemConferida) {
      const margens = (config.dropLines || []).map((s) => new RegExp(s));
      const margem = crops.figures.flatMap((box) =>
        margemNoRecorte(file, box, margens, config.page?.h),
      );
      if (margem.length)
        throw new Error(
          `Item ${n}: recorte traz margem da página (${JSON.stringify(margem)}). Ajuste a caixa ou, se for conteúdo da prova, marque imageOnly.margemConferida.`,
        );
    }
    const reviewedImage = review.imageOnly?.reviewedSha256;
    if (crops && reviewedImage && reviewedImage !== crops.sha256)
      throw new Error(
        `Item ${n}: recorte difere do revisado (${crops.sha256}). Confira a imagem e atualize reviewedSha256.`,
      );
    const ctx = crops ? "" : flat(withCitedText(context, texts));
    const statement = crops ? "" : flat(b.lines);
    const warnings = crops ? [IMAGE_ONLY_WARNING] : [];
    if (answer === undefined)
      warnings.push("Item ausente do gabarito oficial.");
    if (answer === null) warnings.push("Item anulado no gabarito definitivo.");
    if (review.figure)
      warnings.push(
        `Item depende de figura não reproduzida. Consulte o caderno oficial, p. ${b.page}.`,
      );
    const pdfUrl = `${config.caderno.url}#page=${b.page}`;
    const ref = `${ex.nome} ${config.edicao}, ${config.caderno.nome}, item ${n}. ${config.caderno.url}`;
    items.push({
      id: `${config.idPrefix}-${n}`,
      title: `Item ${n} - ${ex.nome} ${config.edicao}`,
      year: config.edicao,
      index: n,
      number: n,
      discipline: faixa.discipline,
      format: "certo-errado",
      context: forDisplay(ctx),
      alternativesIntroduction: forDisplay(statement),
      alternatives: CE.map((a) => ({
        ...a,
        file: null,
        isCorrect: a.letter === answer,
      })),
      files: crops ? crops.figures.map((f) => f.url) : [],
      figures: crops ? crops.figures : [],
      ...(crops && { imageOnly: true }),
      tags: [faixa.discipline, ex.banca.toLowerCase()],
      sourceUrl: pdfUrl,
      language: null,
      qualityWarnings: warnings,
      source: ex.source,
      exam: {
        kind: ex.kind,
        banca: ex.banca,
        orgao: ex.orgao,
        nome: ex.nome,
        edicao: config.edicao,
        aplicacao: config.aplicacao ?? null,
        nivel: ex.nivel ?? null,
        caderno: config.caderno.nome,
        curso: null,
        cargo: config.cargo ?? null,
      },
      answer: {
        letter: answer ?? null,
        annulled: answer === null,
        kind: "definitivo",
      },
      status: review.skip
        ? "excluida"
        : review.figure
          ? "requer-figura"
          : answer === undefined
            ? "sem-gabarito"
            : "revisado",
      statusReason: review.skip || null,
      provenance: {
        pdfUrl,
        page: b.page,
        cadernoSha256: hashes.caderno,
        gabaritoUrl: config.gabarito.url,
        gabaritoSha256: hashes.gabarito,
        retrievedAt,
        method: crops
          ? "recorte-de-imagem+revisao-visual"
          : "pdftotext-layout-por-coluna+fidelidade-de-tokens+revisao",
        textSha256: crops
          ? crops.sha256
          : sha256(tokens(`${ctx}\n${statement}`).join(" ")),
        ...(review.imageOnly?.dedupe && {
          dedupeKey: `imagem:${review.imageOnly.dedupe}`,
        }),
      },
      rights: {
        restricted: true,
        owner: ex.banca,
        basis: "sem-licenca:decisao-do-autor",
        attribution: `${ex.banca} / ${ex.orgao}. ${ref}`,
        thirdPartyExcerpts: (review.credits || []).map((c) => ({ credito: c })),
      },
    });
  }
  return items;
}

// Todo token da coluna (menos as linhas descartadas) tem de aparecer, na mesma
// ordem, no texto dos blocos: nada se perde nem se inventa.
// cortarJustificativa (caderno "com justificativa", PC-DF): a justificativa do
// gabarito vem logo depois do item, às vezes na mesma linha ("...praticado.
// JUSTIFICATIVA - CERTO. ..."), e vai até o próximo item ou texto. Sai do item
// (entregaria a resposta). Às vezes vem sem o rótulo ("ERRADO. O Hyper-V...")
// ou, no anulado, só "ITEM ANULADO.". Devolve os itens sem justificativa.
const JUSTIFICATIVA =
  /JUSTIFICATIVA(?=\s*(?:[-–:]|$))|ITEM ANULADO\.|^(?:CERTO|ERRADO)\.(?=\s|$)/;
export function cutJustificativa(blocks) {
  const sem = [];
  for (const b of blocks) {
    if (b.kind !== "item") continue;
    const i = b.lines.findIndex((l) => JUSTIFICATIVA.test(l));
    if (i < 0) {
      sem.push(b.number);
      continue;
    }
    const head = b.lines[i].slice(0, b.lines[i].search(JUSTIFICATIVA)).trim();
    b.lines = [...b.lines.slice(0, i), ...(head ? [head] : [])];
  }
  return sem;
}

// numeracaoDeLinha: depois da fidelidade, o contexto com número de linha na
// margem ("4    tanque", e a linha 1 como "\\t/1") é refeito sem os números,
// que não entram na transcrição (como na UEM). Parágrafo novo: linha com recuo
// além do recuo dominante do texto, ou volta à margem (comando).
const LINE_NUMBER = /^(\s*)(?:\\t\/\d{1,3}|\d{1,3})(?=\s{2,}\S)/;
const LONE_LINE_NUMBER = /^\s*(?:\\t\/)?\d{1,3}\s*$/;
export function stripLineNumbers(blocks) {
  for (const b of blocks) {
    if (b.kind !== "context" || !b.raw?.some((l) => LINE_NUMBER.test(l)))
      continue;
    // Número de linha sozinho na linha (o pdftotext às vezes o separa do
    // texto: "19" / "dormimos pode reduzir...") também sai, sem abrir
    // parágrafo (PRF 2018).
    const raw = b.raw
      .filter((l) => !LONE_LINE_NUMBER.test(l))
      .map((l) => l.replace(LINE_NUMBER, (m) => " ".repeat(m.length)));
    const count = {};
    for (const l of raw) count[indentOf(l)] = (count[indentOf(l)] || 0) + 1;
    const body = Number(
      Object.entries(count).sort((a, c) => c[1] - a[1] || a[0] - c[0])[0][0],
    );
    const lines = [];
    let prev = body;
    for (const l of raw) {
      const ind = indentOf(l);
      // Fonte (recuo bem maior) em várias linhas continua o mesmo parágrafo.
      const fonte = ind >= body + 12 && Math.abs(ind - prev) <= 2;
      const novo =
        lines.length &&
        !fonte &&
        (ind >= body + 4 || (ind < body - 2 && prev >= body - 2));
      if (novo) lines.push("");
      lines.push(l.trim());
      prev = ind;
    }
    b.lines = lines;
  }
}

export function checkFidelity(columns, blocks, drop) {
  const src = tokens(
    joinHyphenated(
      columns
        .flatMap((c) => c.text.split("\n"))
        .map((l) => l.trim())
        .filter((l) => l && !drop.some((re) => re.test(l)))
        .join("\n"),
    ),
  );
  const got = tokens(
    joinHyphenated(
      blocks
        .map(
          (b) => (b.kind === "item" ? `${b.number} ` : "") + b.lines.join("\n"),
        )
        .join("\n"),
    ),
  );
  for (let i = 0; i < Math.max(src.length, got.length); i++)
    if (src[i] !== got[i])
      return { ok: false, at: i, expected: src[i], got: got[i] };
  return { ok: true };
}

// Texto das colunas do caderno, em blocos de contexto e itens, conferido token
// a token contra a página.
function textBlocks(file, config) {
  const { w: pw, h: ph, top = 40, bottom = 40, split } = config.page;
  const columns = [];
  // pageTop: topo próprio de uma página (ex.: p. 1 com o quadro de instruções
  // em largura total, que não é prova).
  for (const page of config.pages) {
    const y = config.pageTop?.[page] ?? top;
    // larguraTotal: páginas de uma coluna só (texto em largura total).
    const faixas = (config.larguraTotal || []).includes(page)
      ? [[0, pw]]
      : [
          [0, split],
          [split, pw - split],
        ];
    for (const [x, w] of faixas)
      columns.push({
        page,
        text: columnText(file, page, {
          x,
          y,
          w,
          h: ph - y - bottom,
        }).replace(MARCADOR_OCULTO, ""),
      });
  }
  const drop = (config.dropLines || []).map((s) => new RegExp(s));
  for (const c of columns)
    c.text = c.text
      .split("\n")
      .filter((l) => !drop.some((re) => re.test(l.trim())))
      .join("\n");
  const blocks = splitItems(
    columns,
    config.items,
    (config.contextStarts || []).map((r) => new RegExp(r)),
    {
      numeroSozinho: config.numeroSozinho === true,
      numeracaoDeLinha: config.numeracaoDeLinha === true,
      fonteEmBloco: config.fonteEmBloco !== false,
      continuaParagrafo: (config.continuaParagrafo || []).map(
        (r) => new RegExp(r),
      ),
      abreParagrafo: (config.abreParagrafo || []).map((r) => new RegExp(r)),
    },
  );
  const fid = checkFidelity(columns, blocks, drop);
  if (!fid.ok)
    throw new Error(
      `Texto não é literal no token ${fid.at}: "${fid.got}" ≠ "${fid.expected}".`,
    );
  if (config.numeracaoDeLinha) stripLineNumbers(blocks);
  if (config.cortarJustificativa) {
    const sem = cutJustificativa(blocks);
    if (sem.length) console.warn(`Itens sem justificativa: ${sem.join(", ")}`);
  }
  return blocks;
}

// semCamadaDeTexto: caderno só de imagem (PC-DF 2020, Conhecimentos Básicos).
// Não há texto para transcrever: todo item precisa de recorte revisado
// (imageOnly), e a página do item é a do último recorte.
export function blocksFromCrops(config) {
  const { first, last } = config.items;
  const blocks = [];
  for (let n = first; n <= last; n++) {
    const crop = config.questions?.[n]?.imageOnly;
    const list = Array.isArray(crop)
      ? crop
      : (crop?.recortes ?? (crop ? [crop] : []));
    if (!list.length)
      throw new Error(
        `Item ${n}: caderno sem camada de texto exige recorte (imageOnly).`,
      );
    blocks.push({ kind: "item", number: n, lines: [], page: list.at(-1).page });
  }
  return blocks;
}

async function main() {
  const [configPath, flag] = process.argv.slice(2);
  const config = JSON.parse(await readFile(configPath, "utf8"));
  const cad = await fetchOficial(config.caderno.url);
  const gab = await fetchOficial(config.gabarito.url);
  for (const [k, r] of [
    ["caderno", cad],
    ["gabarito", gab],
  ])
    if (config[k].sha256 && config[k].sha256 !== r.sha256)
      throw new Error(`${k}: SHA-256 mudou (${r.sha256}). Revise de novo.`);
  const blocks = config.semCamadaDeTexto
    ? blocksFromCrops(config)
    : textBlocks(cad.file, config);
  const numbers = blocks.filter((b) => b.kind === "item").map((b) => b.number);
  const want = config.items.last - config.items.first + 1;
  if (numbers.length !== want)
    throw new Error(
      `Achei ${numbers.length} itens, esperava ${want} (último: ${numbers.at(-1)}).`,
    );
  const answers = parseGabaritoCE(
    execFileSync("pdftotext", ["-layout", gab.file, "-"], { encoding: "utf8" }),
  );
  // gabaritosExtras: caderno único com gabaritos definitivos separados (ex.:
  // PC-AL 2021, conhecimentos gerais e específicos). Respostas somadas; um
  // item presente em dois gabaritos é erro.
  for (const extra of config.gabaritosExtras || []) {
    const r = await fetchOficial(extra.url);
    if (extra.sha256 && extra.sha256 !== r.sha256)
      throw new Error(`gabarito extra: SHA-256 mudou (${r.sha256}).`);
    const more = parseGabaritoCE(
      execFileSync("pdftotext", ["-layout", r.file, "-"], { encoding: "utf8" }),
    );
    for (const [n, v] of Object.entries(more)) {
      if (n in answers) throw new Error(`Item ${n} em mais de um gabarito.`);
      answers[n] = v;
    }
  }
  if (flag === "--review") {
    for (const b of blocks)
      console.log(
        b.kind === "item"
          ? `  [${b.number}] (${answers[b.number] ?? "ANULADO/AUSENTE"}) ${b.lines.join(" ")}`
          : `\n## p.${b.page} CONTEXTO: ${b.lines.join(" ")}`,
      );
    return;
  }
  const items = buildItems(blocks, {
    config,
    answers,
    retrievedAt: new Date().toISOString().slice(0, 10),
    hashes: { caderno: cad.sha256, gabarito: gab.sha256 },
    file: cad.file,
    mediaRoot: path.join(root, "data", "media"),
  });
  const target = path.join(root, "data", "sources", `${config.idPrefix}.json`);
  await mkdir(path.dirname(target), { recursive: true });
  const file = { source: config.exame.source, items };
  await writeFile(target + ".tmp", JSON.stringify(file, null, 1));
  await rename(target + ".tmp", target);
  const by = (s) => items.filter((i) => i.status === s).length;
  console.log(
    `${config.idPrefix}: ${items.length} itens, ${by("revisado")} revisados (${items.filter((i) => i.answer.annulled).length} anulados), ${by("requer-figura")} requer-figura, ${by("excluida")} excluídos`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
