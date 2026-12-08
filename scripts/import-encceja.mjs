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
import { readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { fetchOficial } from "./fetch-oficial.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
export const lineHash = (line) => sha256(line.trim()).slice(0, 16);
const BARCODE = /^\*[A-Za-z0-9]+\*$/;
const HEADER = /^QUESTÃO (\d+)$/;
// Questão discursiva (ENADE/Revalida) não tem alternativas: encerra a questão
// anterior e é descartada.
const DISCURSIVE = /^QUESTÃO DISCURSIVA\b/;
// Fim de enunciado de apoio: referência bibliográfica ou de site.
// Algarismo romano seguido de ponto ("II. A placenta…") abre proposição,
// não crédito.
const CREDIT_START =
  /^(?:(?![IVXL]+\. )[A-ZÀ-Ý][A-ZÀ-Ý'’-]+(?: [A-ZÀ-Ý][A-ZÀ-Ý'’-]+)*[,.] |Disponível em|Disponible en|Available at:|Fonte:)|(?:Acesso em:|\((?:adaptado|fragmento)\)\.)/;
// Sobrenome em caixa alta ("KRUGMAN, P.", "IPEA. Avaliação…") abre crédito;
// mas sigla ou século no começo de uma linha que continua a frase da anterior
// ("…em função da variação do" / "INPC. Isso…", "…do século" / "XIX, as…",
// CNU 2024) é texto: a linha anterior termina em letra minúscula ou vírgula.
const CAPS_CREDIT =
  /^(?![IVXL]+\. )[A-ZÀ-Ý][A-ZÀ-Ý'’-]+(?: [A-ZÀ-Ý][A-ZÀ-Ý'’-]+)*[,.] /;
const MID_SENTENCE = /[a-zß-ÿ,]$/;
export const isCreditStart = (line, previous = "") =>
  CREDIT_START.test(line) &&
  !(
    CAPS_CREDIT.test(line) &&
    !/Acesso em:|\((?:adaptado|fragmento)\)\./.test(line) &&
    MID_SENTENCE.test(String(previous).trimEnd())
  );

export const tokens = (text) =>
  text.normalize("NFC").split(/\s+/).filter(Boolean);

// Separa o texto extraído em questões; cada linha guarda a página de origem.
// Bancas fora do INEP numeram de outro jeito ("Questão 01", "01 -", "1. Leia"):
// a config pode trocar o cabeçalho com `header` (regex com o número no grupo
// 1). O texto que vem depois do cabeçalho na mesma linha é da questão.
// Opções (vestibulares):
// - secao: regex de linha que abre um bloco ("Questões de 20 a 23 (Opção
//   Espanhol)"): encerra a questão aberta, e o material até o próximo
//   cabeçalho (texto-base comum a várias questões) não entra em nenhuma. O
//   grupo 1 é o primeiro número do bloco; o grupo 2, se houver, é a variante
//   (língua estrangeira), traduzida por `variantes` ({ "Espanhol": "es" }).
//   Variante sem tradução (ou vazia) é a principal.
// - ignorar: regexes de linhas soltas que não são de questão (título de área).
// - sequencial: cabeçalho só vale se for o número seguinte ao anterior, para
//   não confundir item numerado do texto ("1. En estas tierras") com questão.
//   Seção sem número ("LÍNGUA INGLESA") não mexe na sequência.
// - faixas de textoBase ({ de, ate }): texto-base que não cita as questões
//   ("LÍNGUA PORTUGUESA" + texto + questões 1 a 10) serve às questões de..ate
//   quando vem logo antes da questão `de`.
// - descartarBlocos ({ inicio, ultimo, fim }): trecho que não é da prova
//   (justificativas do gabarito preliminar com o caderno): da linha `inicio`
//   até a primeira linha `fim` depois da linha `ultimo` (a da última letra),
//   mesmo que passe para outra coluna ou página. Cabeçalho de questão dentro
//   do trecho interrompe a importação, salvo com `ateCabecalho` (caderno com
//   justificativas da SERES-PE): depois da linha `ultimo`, o cabeçalho da
//   questão seguinte também fecha o trecho e abre a questão.
export function splitQuestions(pages, header = HEADER, options = {}) {
  const {
    secao,
    ignorar = [],
    sequencial = false,
    variantes = {},
    textoBase,
    ultimaLetra,
    faixasTextoBase = [],
    blocoInicio = [],
    variantesEmOrdem,
    descartarBlocos = [],
  } = options;
  let descartando = null;
  // Uma faixa de variantes (objeto) ou várias (lista), cada uma com a sua
  // contagem de aberturas.
  const faixasEmOrdem = [variantesEmOrdem ?? []]
    .flat()
    .map((faixa) => ({ faixa, ordem: 0 }));
  let faixaVariante = null;
  const questions = [];
  // Material fora de questão (texto-base comum a várias questões), com a
  // variante em que apareceu.
  const blocks = [];
  let orphan = null;
  let current = null;
  let variant = null;
  let last = null;
  for (const { page, text, continua } of pages) {
    // Faixa (extractPages) que continua o parágrafo da anterior: tira a linha
    // em branco do fim da faixa anterior.
    const target = (current ?? orphan)?.lines;
    if (continua && target)
      while (target.length && !target.at(-1)) target.pop();
    for (const raw of text.split("\n")) {
      const line = raw.trimEnd();
      const trimmed = line.trim();
      if (BARCODE.test(trimmed)) continue;
      if (ignorar.some((r) => r.test(trimmed))) continue;
      if (!descartando) {
        const bloco = descartarBlocos.find((b) => b.inicio.test(trimmed));
        if (bloco) descartando = { bloco, ultimo: false, page };
      }
      if (
        descartando &&
        descartando.ultimo &&
        descartando.bloco.ateCabecalho &&
        header.test(trimmed)
      )
        descartando = null;
      if (descartando) {
        if (header.test(trimmed))
          throw new Error(
            `Bloco descartado da p. ${descartando.page} sem fim antes de "${trimmed}".`,
          );
        if (descartando.bloco.ultimo.test(trimmed)) descartando.ultimo = true;
        if (descartando.ultimo && descartando.bloco.fim.test(trimmed))
          descartando = null;
        continue;
      }
      // variantesEmOrdem (UEM): a mesma linha ("Leia o texto a seguir para
      // responder as questões de 11 a 14.") abre, em ordem, a versão de cada
      // língua. A linha não é consumida: ela é o começo do texto-base.
      // Em lista, cada faixa tem o seu `inicio` e a sua ordem (UEM 2022:
      // línguas em 26-30 e matérias específicas em 31-40). Com `consome`, a
      // linha é só o título da variante ("BIOLOGIA") e não entra no texto.
      const emOrdem = faixasEmOrdem.find((f) => f.faixa.inicio.test(trimmed));
      if (emOrdem) {
        variant = emOrdem.faixa.variantes[emOrdem.ordem++] ?? null;
        faixaVariante = variant && emOrdem.faixa;
        current = null;
        orphan = null;
        last = emOrdem.faixa.de - 1;
        if (emOrdem.faixa.consome) continue;
      }
      // blocoInicio: linha que encerra a questão aberta e abre um bloco de
      // texto-base (mantendo a linha), para texto sem rótulo colado na última
      // alternativa da questão anterior ("Mátria", "Aula de português").
      if (textoBase && blocoInicio.some((r) => r.test(trimmed))) {
        current = null;
        orphan = { page, variant, lines: [trimmed] };
        blocks.push(orphan);
        continue;
      }
      const section = secao && trimmed.match(secao);
      if (section) {
        current = null;
        orphan = null;
        variant = variantes[section.groups?.variante ?? section[2]] ?? null;
        if (section[1] !== undefined) last = Number(section[1]) - 1;
        // Grupo nomeado `ate` ("Questões de 1 a 4 (Opção Inglês)"): depois
        // da última questão da opção, volta para a prova comum.
        faixaVariante =
          variant && section.groups?.ate
            ? { ate: Number(section.groups.ate) }
            : null;
        continue;
      }
      let head = trimmed.match(header);
      if (head && sequencial && last !== null && Number(head[1]) !== last + 1)
        head = null;
      // Depois da última questão de língua, volta para a prova comum.
      if (head && faixaVariante && Number(head[1]) > faixaVariante.ate) {
        variant = null;
        faixaVariante = null;
      }
      if (DISCURSIVE.test(trimmed)) current = null;
      else if (head) {
        const number = Number(head[1]);
        last = number;
        current = {
          number,
          ...(variant && { variant, key: `${number}-${variant}` }),
          page,
          lines: [],
        };
        questions.push(current);
        if (orphan) orphan.before = number;
        orphan = null;
        const rest = trimmed.slice(head[0].length).trim();
        if (rest) current.lines.push(rest);
      } else if (current) current.lines.push(trimmed);
      else if (textoBase) {
        if (!orphan) {
          orphan = { page, variant, lines: [] };
          blocks.push(orphan);
        }
        orphan.lines.push(trimmed);
      }
    }
  }
  if (textoBase)
    attachShared(questions, blocks, textoBase, ultimaLetra, faixasTextoBase);
  return questions;
}

// Texto-base comum: o bloco que segue a última alternativa de uma questão
// (depois da primeira linha em branco) ou que fica entre uma seção e a
// primeira questão é de outras questões, citadas no próprio bloco ("responda
// às questões 2 e 3", "Text 1 (for questions 20 and 21)", "questão 18").
// Ele entra, literal, no começo de cada questão citada. Bloco solto antes de
// uma questão sem citação interrompe a importação (revisão ou `ignorar`).
const MENTION =
  /(?:quest(?:ão|ões|ions?)|cuesti(?:ón|ones))\s+(?:de\s+)?(\d+)(?:\s+(?:e|y|and|a|to)\s+(\d+))?/i;
export function attachShared(
  questions,
  blocks,
  mention = MENTION,
  ultima,
  faixas = [],
) {
  const all = [...blocks];
  for (const q of questions) {
    if (!ultima) break;
    let i = q.lines.length - 1;
    while (i >= 0 && !q.lines[i].startsWith(`${ultima} `)) i--;
    if (i < 0) continue;
    while (i < q.lines.length && q.lines[i]) i++;
    const rest = q.lines.slice(i);
    if (!rest.some(Boolean)) continue;
    q.lines = q.lines.slice(0, i);
    all.push({
      page: q.page,
      variant: q.variant ?? null,
      lines: rest,
      after: q,
    });
  }
  for (const block of all) {
    const lines = block.lines;
    while (lines.length && !lines[0]) lines.shift();
    while (lines.length && !lines.at(-1)) lines.pop();
    if (!lines.length) continue;
    const cited = lines.slice(0, 4).join(" ").match(mention);
    // Sem citação, vale a faixa da config que começa na questão seguinte.
    const next = block.before ?? (block.after && block.after.number + 1);
    const faixa = !cited && faixas.find((f) => f.de === next);
    const m = cited ?? (faixa && [null, faixa.de, faixa.ate]);
    // Sem citação depois das alternativas (crédito de figura): volta para a
    // própria questão; a revisão decide com dropLineHashes.
    if (!m && block.after) {
      block.after.lines.push("", ...lines);
      continue;
    }
    if (!m)
      throw new Error(
        `Texto fora de questão na p. ${block.page} sem citar a quais questões serve: "${lines[0].slice(0, 60)}…"`,
      );
    const [de, ate] = [Number(m[1]), Number(m[2] ?? m[1])];
    const inRange = (variant) =>
      questions.filter(
        (q) =>
          q.number >= de && q.number <= ate && (q.variant ?? null) === variant,
      );
    // Texto-base colado na última questão da opção de língua, mas que cita
    // questões da prova comum ("…responder às questões de 5 a 9" depois da
    // questão 4 de Inglês, UEG 2026/1): serve à prova comum.
    const own = inRange(block.variant);
    const targets = own.length || !block.variant ? own : inRange(null);
    if (!targets.length)
      throw new Error(
        `Texto-base da p. ${block.page}: questões ${de}-${ate} não encontradas.`,
      );
    for (const q of targets) {
      q.lines = [...lines, "", ...q.lines];
      q.sharedPage = Math.min(q.sharedPage ?? block.page, block.page);
    }
  }
}

// Letra da alternativa como no gabarito: "a)" → "A". Somatória (UEM, UFSC):
// "01)" → "01".
export const letterOf = (marker) =>
  /\d/.test(marker)
    ? marker.replace(/\D/g, "")
    : marker.replace(/[^A-Za-z]/g, "").toUpperCase();

// Somatória: a proposição está certa se o seu valor (01, 02, 04, 08, 16)
// compõe a soma oficial.
export const inSum = (letter, soma) =>
  soma != null && (Number(letter) & Number(soma)) !== 0;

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
// itensRomanos (Cebraspe, múltipla escolha): "II A gravidade…", sem ponto
// depois do algarismo, também é item de lista. Só com a opção, porque "I" no
// começo de linha pode ser o pronome inglês.
const ROMAN_ITEM = /^[IVX]{1,4}\s/;
// Travessão no começo da linha só é item de lista quando a linha anterior
// fecha a frase (: ; . ! ?) ou já é item; no meio da frase é aparte ("– disse
// ele –") e continua o parágrafo.
const DASH_ITEM = /^–\s/;
export function isListItem(line, previous = "", itensRomanos = false) {
  if (itensRomanos && ROMAN_ITEM.test(line)) return true;
  if (!LIST_ITEM.test(line)) return false;
  if (!DASH_ITEM.test(line)) return true;
  const prev = String(previous).trimEnd();
  return /[:;.!?]$/.test(prev) || LIST_ITEM.test(prev.trimStart());
}
export const joinProse = (lines, itensRomanos = false) =>
  lines.reduce(
    (text, line, i) =>
      i === 0
        ? line
        : text +
          (isListItem(line, lines[i - 1], itensRomanos) ? "  \n" : " ") +
          line,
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

// creditLines: hashes (lineHash) de linhas que abrem crédito fora do padrão
// de CREDIT_START ("Araújo, Emanuel.", "(Bráulio Bessa – Valores)").
export function toParagraphs(
  lines,
  {
    verse = false,
    titleLines = 0,
    creditLines = [],
    comandoPrimeiro = false,
    itensRomanos = false,
  } = {},
) {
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
    // comandoPrimeiro (UEM): "Assinale o que for correto sobre o poema" vem
    // antes do texto de apoio.
    const command = comandoPrimeiro ? b === 0 : b === blocks.length - 1;
    const creditAt = command
      ? -1
      : lines.findIndex(
          (l, i) =>
            // Verso termina sem pontuação: no poema, a linha anterior não
            // diz se a frase continua.
            isCreditStart(l, verse ? "" : lines[i - 1]) ||
            creditLines.includes(lineHash(l)),
        );
    const main = creditAt >= 0 ? lines.slice(0, creditAt) : lines;
    const credit = creditAt >= 0 ? lines.slice(creditAt) : [];
    // O comando da questão é sempre prosa, mesmo depois de um poema.
    if (main.length)
      paragraphs.push({
        kind: "text",
        text:
          verse && !command ? main.join("  \n") : joinProse(main, itensRomanos),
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
    // Cebraspe (A–E) completa a grade com "0" nas casas vazias: número 0
    // com resposta 0 não é questão.
    const used = nums.map((n, k) => n !== "0" || letters[k] !== "0");
    if (
      !letters.every(
        (t, k) => !used[k] || /^[A-E]$/.test(t) || ANNULLED.test(t),
      )
    )
      continue;
    nums.forEach((n, k) => {
      if (!used[k]) return;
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

// Gabarito em pares "1- C   2- D ..." (Cesgranrio), vários por linha.
export function parseGabaritoPares(text) {
  const answers = {};
  for (const m of text.matchAll(
    /(?:^|\s)(\d{1,3})\s*-\s*([A-E]|\*|X|Anulada)(?=\s|$)/gim,
  ))
    answers[Number(m[1])] = /^[A-E]$/.test(m[2]) ? m[2] : null;
  if (!Object.keys(answers).length) throw new Error("Gabarito vazio.");
  return answers;
}

// Gabarito em colunas lado a lado (UPE): em cada linha, número seguido de uma
// ou duas respostas. Duas respostas = opção de língua estrangeira; a segunda
// vai para a variante `segunda` ("20-es"). NULA/ANULADA = anulada.
const ANSWER = /^(?:[A-E]|NULA|ANULAD[AO]|\*)$/i;
export function parseGabaritoColunas(text, segunda) {
  const answers = {};
  for (const line of text.split("\n")) {
    const seen = new Set();
    const t = line.trim().split(/\s+/);
    for (let i = 0; i < t.length; i++) {
      if (!/^\d{1,3}$/.test(t[i]) || !ANSWER.test(t[i + 1] ?? "")) continue;
      const n = Number(t[i]);
      const value = (x) => (/^[A-E]$/.test(x) ? x : null);
      // Udesc: a opção de língua repete o número na mesma linha ("29 E   29 B"):
      // a segunda ocorrência vai para a variante `segunda`.
      if (segunda && seen.has(n)) {
        answers[`${n}-${segunda}`] = value(t[i + 1]);
        i++;
        continue;
      }
      seen.add(n);
      answers[n] = value(t[i + 1]);
      if (ANSWER.test(t[i + 2] ?? "") && segunda) {
        answers[`${n}-${segunda}`] = value(t[i + 2]);
        i++;
      }
      i++;
    }
  }
  if (!Object.keys(answers).length) throw new Error("Gabarito vazio.");
  return answers;
}

// Gabarito transcrito na config (UEM: o PDF não tem texto extraível; UEG: a
// grade tem colunas desalinhadas e legenda de anuladas/alteradas).
// `respostas`: { "1": ["27", "01-02-08-16"], "2": "D", "11-en": null }.
// A soma tem de bater com as proposições listadas, o que pega erro de
// transcrição.
export function gabaritoTranscrito({ respostas }) {
  const answers = {};
  for (const [key, value] of Object.entries(respostas)) {
    if (value === null) {
      answers[key] = null;
      continue;
    }
    // Objetiva comum (UEG): a letra definitiva ("D"), já com a alteração
    // pós-recurso aplicada.
    if (typeof value === "string") {
      if (!/^[A-E]$/.test(value))
        throw new Error(`Gabarito ${key}: letra inválida "${value}".`);
      answers[key] = value;
      continue;
    }
    const [soma, lista] = value;
    const total = lista
      ? lista.split("-").reduce((s, v) => s + Number(v), 0)
      : 0;
    if (total !== Number(soma))
      throw new Error(`Gabarito ${key}: ${lista} não soma ${soma}.`);
    answers[key] = soma;
  }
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

// Parágrafo que passa de uma coluna para a outra pode sair em dois lugares
// do modo -raw (a outra coluna vem antes). Aceita no máximo `pieces` trechos
// contíguos, cada um presente na página, cobrindo o texto inteiro na ordem.
export function containsRuns(haystack, needle, pieces = 2) {
  const h = squash(haystack);
  let rest = squash(needle);
  for (let k = 0; k < pieces && rest; k++) {
    let lo = 0;
    let hi = rest.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (h.includes(rest.slice(0, mid))) lo = mid;
      else hi = mid - 1;
    }
    if (!lo) return false;
    rest = rest.slice(lo);
  }
  return !rest;
}

export const ENCCEJA = {
  nome: "ENCCEJA",
  source: "inep-encceja",
  kind: "certificacao",
  curso: null,
};
export const exame = (config) => ({ ...ENCCEJA, ...config.exame });

// Faixas de questões com outra disciplina (ex.: Formação Geral do ENADE,
// comum a todos os cursos): [{ "de": 1, "ate": 15, "discipline": "formacao-geral" }].
// Faixa com `variante` só vale para a questão dessa variante (UEM 2022: 31-40
// de cada matéria específica); as sem `variante` valem para todas.
export function disciplineFor(config, number, variant) {
  const range = (config.faixas || []).find(
    (f) =>
      number >= f.de &&
      number <= f.ate &&
      (f.variante === undefined || f.variante === variant),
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

// Linha justificada pode vir com espaços repetidos entre as palavras (Cebraspe
// SEED-PR): viram um. Não toca a quebra de verso ("  \n") nem tokens.
export const squashSpaces = (text) =>
  String(text ?? "").replace(/(\S) {2,}(?=\S)/g, "$1 ");

// Texto de saída para a tela (Markdown). Não entra no hash de revisão, que é
// calculado antes sobre a transcrição literal.
// - Marcador de rodapé no começo da linha ("* Letra de canção...") não vira
//   item de lista: o asterisco, o hífen ou o "1." são escapados.
// - Endereço quebrado no fim da linha ("...x0x7oh" / "45i?si=EOQ...") volta a
//   ser um só: a continuação traz caractere típico de URL (?, =, &, %).
// - Espaços repetidos viram um (squashSpaces).
export function forDisplay(text) {
  return (
    squashSpaces(text)
      .replace(/^([ \t]*)([*+-])(?=\s)/gm, "$1\\$2")
      .replace(/^([ \t]*\d+)\.(?=\s)/gm, "$1\\.")
      // "TCP/" no fim da linha + "IP" na seguinte: a barra não leva espaço.
      .replace(/([A-Za-z0-9])\/ (?=[A-Za-z0-9])/g, "$1/")
      .replace(
        /((?:https?:\/\/|www\.)[^\s<>()]*[\w/])\s+([\w.\-~]*[?=&%][^\s<>()]*)/g,
        "$1$2",
      )
  );
}

export const fromDisplay = (text) =>
  String(text ?? "")
    .replace(/^([ \t]*)\\([*+-])(?=\s)/gm, "$1$2")
    .replace(/^([ \t]*\d+)\\\.(?=\s)/gm, "$1.");

export function buildQuestion(raw, { config, answers, retrievedAt }) {
  const faixa = disciplineFor(config, raw.number, raw.variant);
  const ex = {
    ...exame(config),
    ...(faixa.curso !== undefined && { curso: faixa.curso }),
  };
  const review = config.questions?.[raw.key ?? raw.number] || {};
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
  // itensRomanos: o algarismo que o bbox separa do texto do item ("I", linha
  // em branco, "O compromisso…") volta para a linha do item.
  if (config.itensRomanos)
    for (let i = 0; i < lines.length; i++) {
      if (!/^[IVX]{1,4}$/.test(lines[i])) continue;
      let j = i + 1;
      while (j < lines.length && !lines[j]) j++;
      if (j < lines.length && j > i)
        lines.splice(i, j - i + 1, `${lines[i]} ${lines[j]}`);
    }
  // juntarComAnterior: a linha listada continua o parágrafo anterior; tira a
  // quebra que o bbox pôs antes dela (entrelinha irregular no meio da frase).
  for (const h of review.juntarComAnterior || []) {
    const at = lines.findIndex((l) => l && lineHash(l) === h);
    if (at < 1 || lines[at - 1])
      throw new Error(
        `Questão ${raw.number}: juntarComAnterior sem quebra antes da linha ${h}.`,
      );
    let from = at - 1;
    while (from > 0 && !lines[from - 1]) from--;
    lines.splice(from, at - from);
  }
  // A conferência de literalidade usa as linhas já reemparelhadas (mesmos
  // tokens, ordem de leitura do caderno).
  // Hífen real no fim da linha: junta depois de tirar as linhas de figura, para
  // os hashes de dropLineHashes continuarem valendo.
  const joined = joinHyphenated(
    lines.join("\n"),
    config.hifenizacao,
    config.hifenReal,
  ).split("\n");
  const paired = pairBareLetters(joined, config.letters);
  let split;
  try {
    split = splitAlternatives(paired, config.letters);
  } catch (error) {
    throw new Error(`Questão ${raw.key ?? raw.number}: ${error.message}`);
  }
  const { body, alternatives } = split;
  const paragraphs = toParagraphs(body, {
    verse: review.verse,
    titleLines: review.titleLines,
    creditLines: review.creditLines,
    comandoPrimeiro: review.comandoPrimeiro,
    itensRomanos: config.itensRomanos,
  });
  const intro = review.comandoPrimeiro ? paragraphs[0] : paragraphs.at(-1);
  if (!intro || intro.kind !== "text")
    throw new Error(
      `Questão ${raw.number}: comando da questão não encontrado.`,
    );
  const context = review.comandoPrimeiro
    ? paragraphs.slice(1)
    : paragraphs.slice(0, -1);
  const answer = answers[raw.key ?? raw.number];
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
    url: `/media/${ex.source.replace(/^inep-/, "")}/${config.idPrefix}-${raw.key ?? raw.number}-${k + 1}.png`,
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
    id: `${config.idPrefix}-${raw.key ?? raw.number}`,
    title: `Questão ${raw.number}${raw.variant ? ` (${raw.variant})` : ""} - ${ex.nome} ${config.edicao}`,
    year: config.edicao,
    index: raw.number,
    discipline: faixa.discipline,
    context: forDisplay(context.map((p) => p.text).join("\n\n")),
    alternativesIntroduction: forDisplay(intro.text),
    alternatives: alternatives.map((a) => ({
      ...a,
      text: squashSpaces(a.text),
      file: null,
      // "a)" no caderno, "A" no gabarito.
      letter: letterOf(a.letter),
      isCorrect:
        config.formato === "somatoria"
          ? inSum(letterOf(a.letter), answer)
          : letterOf(a.letter) === answer,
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
    // Somatória: letter é a soma oficial ("27"); as proposições que a compõem
    // têm isCorrect.
    ...(config.formato === "somatoria" && { format: "somatoria" }),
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
      ...(raw.sharedPage && { textoBasePage: raw.sharedPage }),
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
// Caracteres que a camada de texto guarda trocados; cada troca foi conferida
// contra o caderno:
// - controle (U+0007 depois do marcador de lista, ENCCEJA 2022): sai; ficam
//   \t, \n, \f e \r, que o pdftotext usa;
// - hífen condicional (U+00AD, Transpetro 2023): sai;
// - aspas simples guardadas como U+201E e U+201F (SEDUC-PI 2025);
// - hífen e hífen inseparável (U+2010, U+2011) no lugar do hífen comum
//   (SEFAZ-RJ 2025, TCE-MG 2025);
// - "e" e "ou" lógicos guardados como letras modificadoras U+02C4 e U+02C5
//   (Banrisul 2025);
// - ligaduras tipográficas (U+FB00 a U+FB04: "conﬁança", CNU 2024);
// - acento em caractere combinante separado da letra (CNU 2024, Transpetro
//   2023): NFC junta;
// - "i" sem pingo seguido de acento combinante (caderno em LaTeX, UFJF PISM
//   2026: "saı́da"): o NFC não junta; volta a ser "i" e o NFC faz "í".
export const caracteresTrocados = (text) =>
  text
    .replace(/[\u0000-\u0008\u000B\u000E-\u001F\u00AD]/g, "")
    .replace(/\u201E/g, "‘")
    .replace(/\u201F/g, "’")
    .replace(/[\u2010\u2011]/g, "-")
    .replace(/\u02C4/g, "∧")
    .replace(/\u02C5/g, "∨")
    .replace(/[\uFB00-\uFB04]/g, (c) => c.normalize("NFKC"))
    .replace(/\u0131(?=[\u0300-\u036F])/g, "i")
    .normalize("NFC");

function pdftotext(file, args) {
  return caracteresTrocados(pdftotextBruto(file, args));
}

function pdftotextBruto(file, args) {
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
    id: `${config.idPrefix}-${raw.key ?? raw.number}`,
    number: raw.number,
    index: raw.number,
    status: "excluida",
    statusReason: config.questions[raw.key ?? raw.number].skip,
    figures: [],
    // Fonte restrita: até a questão excluída leva a marca (o build exige).
    rights: rightsFor(exame(config), config, raw.number, []),
    provenance: { page: raw.page, textSha256: null },
  };
}

// imageOnly: questão que a extração de texto não representa (fórmula,
// tabela, figura com rótulos) entra como RECORTE do caderno oficial, como as
// figuras do INEP. Recorta cada caixa ({ page, x, y, w, h }, pontos do PDF) em
// PNG a 150 dpi e devolve as figuras com a URL de /media e o SHA-256 dos PNGs
// (é o que a revisão confere em reviewedSha256: mudou o recorte, revisa de
// novo).
export function renderCrops(file, boxes, { dir, mediaDir, prefix, page }) {
  const list = Array.isArray(boxes) ? boxes : [boxes];
  if (!list.length) throw new Error(`${prefix}: imageOnly sem recorte.`);
  mkdirSync(dir, { recursive: true });
  const hash = createHash("sha256");
  const figures = list.map((box, k) => {
    for (const f of ["x", "y", "w", "h"])
      if (typeof box[f] !== "number")
        throw new Error(`${prefix}: recorte ${k + 1} sem "${f}".`);
    const fig = {
      ...box,
      page: box.page ?? page,
      url: `/media/${mediaDir}/${prefix}-img${k + 1}.png`,
    };
    const target = path.join(dir, `${prefix}-img${k + 1}.png`);
    renderFigure(file, fig, target);
    hash.update(readFileSync(target));
    return fig;
  });
  return { figures, sha256: hash.digest("hex") };
}

export const IMAGE_ONLY_WARNING =
  "Enunciado e alternativas em imagem (recorte do caderno oficial): o texto não foi transcrito porque a extração não preserva fórmulas, tabelas ou figuras.";

// Questão inteira em imagem: alternativas só com a letra (A–E, ou as
// proposições 01–16 da somatória), gabarito definitivo e status revisado.
export function imageOnlyQuestion(
  raw,
  { config, answers, retrievedAt, file, tmp },
) {
  const faixa = disciplineFor(config, raw.number, raw.variant);
  const ex = {
    ...exame(config),
    ...(faixa.curso !== undefined && { curso: faixa.curso }),
  };
  const key = raw.key ?? raw.number;
  const review = config.questions[key];
  const spec = review.imageOnly;
  const boxes = Array.isArray(spec) ? spec : (spec.recortes ?? [spec]);
  const letters = (spec.letters ?? config.letters).map(letterOf);
  const { figures, sha256: imageSha } = renderCrops(file, boxes, {
    dir: tmp,
    // Fonte restrita: /media/restritas/<source>/, que o servidor só entrega
    // com a fonte em ENABLED_RESTRICTED_SOURCES.
    mediaDir: ex.restricted
      ? `restritas/${ex.source}`
      : ex.source.replace(/^inep-/, ""),
    prefix: `${config.idPrefix}-${key}`,
    page: raw.page,
  });
  const answer = answers[key];
  const warnings = [IMAGE_ONLY_WARNING];
  if (answer === undefined)
    warnings.push("Questão ausente do gabarito oficial.");
  if (answer === null) warnings.push("Questão anulada no gabarito oficial.");
  const pdfUrl = `${config.caderno.url}#page=${figures[0].page}`;
  return {
    id: `${config.idPrefix}-${key}`,
    title: `Questão ${raw.number}${raw.variant ? ` (${raw.variant})` : ""} - ${ex.nome} ${config.edicao}`,
    year: config.edicao,
    index: raw.number,
    discipline: faixa.discipline,
    context: "",
    alternativesIntroduction: "",
    alternatives: letters.map((letter) => ({
      letter,
      text: "",
      file: null,
      isCorrect:
        config.formato === "somatoria"
          ? inSum(letter, answer)
          : letter === answer,
    })),
    files: figures.map((f) => f.url),
    figures,
    imageOnly: true,
    tags: [faixa.discipline],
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
    ...(config.formato === "somatoria" && { format: "somatoria" }),
    answer: {
      letter: answer ?? null,
      annulled: answer === null,
      kind: "definitivo",
    },
    status: "revisado",
    statusReason: null,
    provenance: {
      pdfUrl,
      page: figures[0].page,
      cadernoSha256: config.caderno.sha256,
      gabaritoUrl: config.gabarito.url,
      gabaritoSha256: config.gabarito.sha256,
      retrievedAt,
      method: "recorte-de-imagem+revisao-visual",
      textSha256: imageSha,
      ...(spec.dedupe && { dedupeKey: `imagem:${spec.dedupe}` }),
    },
    rights: rightsFor(ex, config, raw.number, []),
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
      // Palavra só de espaço (tabulação antes do recuo, Caixa 2025): não tem
      // texto e, se entrasse, puxaria `left` da linha para a margem e a linha
      // seguinte pareceria recuo de parágrafo.
      if (!unescape(m[5]).trim()) continue;
      if (!line) {
        line = { words: [], top: y0, bottom: y1, left: x0, blockStart };
        blockStart = false;
        lines.push(line);
      }
      line.words.push(unescape(m[5]).normalize("NFC"));
      line.top = Math.min(line.top, y0);
      line.left = Math.min(line.left, x0);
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
  // box.vaoParagrafo (pontos): limiar fixo para a faixa, quando o vão entre
  // parágrafos fica logo abaixo do limiar calculado (trecho de romance da UEL
  // 2027: entrelinha de 3,2 e parágrafos a 6,05, limiar de 6,15).
  const limit = box?.vaoParagrafo ?? Math.max(PARAGRAPH_GAP, 1.6 * typical + 1);
  // O vão de um bloco é medido até o fundo mais baixo já visto, para palavra
  // solta de linha justificada (bloco próprio, vão negativo) não contar.
  // box.recuo (pontos): texto cujo parágrafo só é marcado pelo recuo da
  // primeira linha (Cesgranrio). Linha que começa mais à direita que a
  // anterior abre parágrafo; a primeira linha da faixa sem recuo continua o
  // parágrafo da faixa anterior (`continua`).
  // Com recuo, a faixa é uma coluna só: ordena as linhas de cima para baixo,
  // porque o -bbox-layout pode trazer um bloco (crédito) antes do texto.
  const recuo = box?.recuo;
  if (recuo) {
    lines.sort((a, b) => a.top - b.top || a.left - b.left);
    // Linha justificada com espaços largos sai em pedaços de mesma altura:
    // junta de novo, senão o pedaço da direita parece recuo de parágrafo.
    for (let i = lines.length - 1; i > 0; i--)
      if (Math.abs(lines[i].top - lines[i - 1].top) < 2) {
        lines[i - 1].words.push(...lines[i].words);
        lines[i - 1].bottom = Math.max(lines[i - 1].bottom, lines[i].bottom);
        lines.splice(i, 1);
      }
  }
  const minLeft = Math.min(...lines.map((l) => l.left));
  let lowest = null;
  const out = lines.map((l, i) => {
    // box.recuoAbsoluto: recuo medido da margem da coluna (diálogos e
    // parágrafos de uma linha seguidos, como em conto com travessões).
    // A segunda linha de uma alternativa "(A) …" fica recuada sob o texto
    // (recuo pendente, CNU 2024): continua a alternativa, não abre parágrafo.
    const indented =
      recuo &&
      i > 0 &&
      !/^\([A-E]\)$/.test(lines[i - 1].words[0]) &&
      (box.recuoAbsoluto
        ? l.left - minLeft > recuo
        : l.left - lines[i - 1].left > recuo);
    const breakBefore =
      indented || (l.blockStart && lowest !== null && l.top - lowest > limit);
    lowest = Math.max(lowest ?? l.bottom, l.bottom);
    // Linha justificada com espaços largos (última linha cheia de um comando
    // do Cebraspe) sai do pdftotext com um bloco por palavra, e cada bloco
    // viraria um parágrafo ("Assinale" / "a" / "opção"). Com
    // config.linhaJustificada, pedaço que tem outro na mesma altura, à sua
    // esquerda, continua a linha. Fica por config porque rótulos de figura
    // e células de tabela também saem lado a lado, e há lotes revisados que
    // contam com eles em linhas separadas (dropLineHashes).
    // O -bbox-layout nem sempre traz os pedaços em ordem: vale haver outra
    // linha na mesma altura, mais à esquerda.
    const fragment =
      Boolean(box?.linhaJustificada) &&
      !recuo &&
      lines.some(
        (o) =>
          o !== l &&
          Math.abs(l.top - o.top) < 2 &&
          Math.abs(l.bottom - o.bottom) < 2 &&
          o.left < l.left,
      );
    return {
      key: l.words.join(" "),
      breakBefore: breakBefore && !fragment,
      fragment,
    };
  });
  // A ordem dos blocos no -bbox-layout nem sempre é a de leitura: a primeira
  // linha é a mais alta.
  if (recuo && lines.length) {
    const first = lines.reduce((a, b) => (b.top < a.top ? b : a));
    out.continua = !(first.left - minLeft > recuo);
  }
  return out;
}

// Insere linha em branco antes das linhas que abrem parágrafo e reúne os
// pedaços de uma linha justificada. Só mexe em quebras de linha, nunca muda
// palavra nem ordem. Cada linha do texto é casada com a
// linha do bbox de mesmo conteúdo (a ordem das duas extrações pode diferir).
export function withParagraphBreaks(text, lines) {
  const queue = new Map();
  for (const l of lines) {
    if (!queue.has(l.key)) queue.set(l.key, []);
    queue.get(l.key).push(l);
  }
  const out = [];
  // Depois de uma linha reunida, a linha em branco que o pdftotext pôs antes
  // do bloco seguinte só fica se esse bloco abre parágrafo (pelo vão).
  let reunida = false;
  for (const line of text.split("\n")) {
    const key = tokens(line).join(" ");
    const { breakBefore, fragment } = (key && queue.get(key)?.shift()) || {};
    if (!key) {
      out.push(line);
      continue;
    }
    if (reunida && !fragment && !breakBefore)
      while (out.length > 1 && out.at(-1).trim() === "") out.pop();
    reunida = Boolean(fragment);
    // Pedaço de linha justificada: volta para a linha de que faz parte, sem
    // a linha em branco que o pdftotext pôs entre os blocos.
    if (fragment) {
      while (out.length > 1 && out.at(-1).trim() === "") out.pop();
      if (out.length && out.at(-1).trim() !== "") {
        out[out.length - 1] = `${out.at(-1).trimEnd()} ${line.trim()}`;
        continue;
      }
    }
    if (breakBefore && out.length && out.at(-1).trim() !== "") out.push("");
    out.push(line);
  }
  return out.join("\n");
}

// Linha que termina em hífen real ("pronto-") recebe a primeira palavra da
// linha seguinte, sem espaço ("pronto-socorro"). Só junta tokens; não troca
// nem remove caractere.
//
// hifenizacao "repete-hifen" (Cesgranrio): a quebra silábica usa hífen comum,
// e o hífen real que cai no fim da linha é repetido no começo da seguinte
// ("Começa-" / "-se"). Então hífen no fim seguido de linha com "-" é real (fica
// um só); sem o "-" na seguinte é quebra silábica e sai. Linha em branco
// inserida entre as duas (falso parágrafo) também sai.
// hifenReal (config): palavras cujo hífen o caderno não repetiu na linha
// seguinte (texto em inglês da Transpetro: "real-" / "time"); nelas o hífen
// fica. Conferidas contra o PDF, uma a uma.
export function joinHyphenated(text, mode, hifenReal = []) {
  const lines = text.split("\n");
  // "repete-hifen-url" (UEL): igual, mas hífen no fim de um endereço é do
  // endereço (na Cesgranrio a URL também leva quebra silábica sem hífen).
  if (mode === "repete-hifen" || mode === "repete-hifen-url") {
    for (let i = 0; i < lines.length - 1; i++) {
      if (!/[\p{L}\p{N}]-$/u.test(lines[i].trimEnd())) continue;
      // Linhas em branco entre as duas partes (virada de coluna ou de
      // página, falso parágrafo) são puladas: a palavra continua depois.
      let j = i + 1;
      while (j < lines.length - 1 && !lines[j].trim()) j++;
      const next = lines[j].trimStart();
      if (!next) continue;
      // Entre algarismos ("1808-" / "1873)") o hífen é do texto.
      // Em URL ("https://…/when-ai-plays-" / "favourites-how…") a UEL não
      // repete o hífen, mas ele é do endereço.
      const lastToken = lines[i].trimEnd().split(/\s+/).pop();
      const real =
        next.startsWith("-") ||
        (/\p{N}-$/u.test(lines[i].trimEnd()) && /^\p{N}/u.test(next)) ||
        (mode === "repete-hifen-url" &&
          /^(?:\(?https?:\/\/|www\.)|\/\S*-$/.test(lastToken));
      const [first, ...rest] = (
        next.startsWith("-") ? next.slice(1) : next
      ).split(/\s+/);
      // Compara por sufixo/prefixo: no modo -raw a linha justificada pode
      // vir sem espaços ("…willmeannearreal-").
      const keep =
        real ||
        hifenReal.some((w) =>
          [...w.matchAll(/-/g)].some(
            ({ index }) =>
              lastToken.endsWith(w.slice(0, index + 1)) &&
              new RegExp(
                `^${w.slice(index + 1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`,
                "u",
              ).test(first),
          ),
        );
      lines[i] = lines[i].trimEnd().slice(0, keep ? undefined : -1) + first;
      lines[j] = rest.join(" ");
      // Linha consumida inteira sai (não vira parágrafo falso), e a linha
      // juntada é conferida de novo: pode terminar em hífen outra vez.
      if (!lines[j]) lines.splice(j, 1);
      if (j > i + 1) lines.splice(i + 1, j - i - 1);
      i--;
    }
    return lines.join("\n");
  }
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
    // Modo também pode ser a lista de faixas da página, { x, w, y?, h?,
    // recuo? } (ex.: coluna que começa depois da numeração de parágrafos do
    // texto-base, ou só o trecho de texto-base no alto da coluna).
    const boxes = Array.isArray(mode)
      ? mode
      : (mode === "duas-colunas"
          ? [
              [0, columnSplit],
              [columnSplit, width - columnSplit],
            ]
          : [[0, width]]
        ).map(([x, w]) => ({ x, w }));
    for (const b of boxes) {
      const box = {
        y: top,
        h: height,
        linhaJustificada: config.linhaJustificada,
        ...b,
      };
      const args = [
        ...p,
        "-x",
        box.x,
        "-y",
        box.y,
        "-W",
        box.w,
        "-H",
        box.h,
      ].map(String);
      const lines = bboxLines(pdftotext(file, ["-bbox-layout", ...args]), box);
      pages.push({
        page: Number(page),
        // layoutTexto (Udesc): o modo padrão espalha a caixinha "A. (   )" em
        // linhas soltas; o -layout mantém a linha, e só os espaços repetidos
        // viram um (nenhum token muda).
        // Marcador de diagramação do Cebraspe ("FimDoTexto", texto branco no
        // fim do texto-base, invisível na página): não é prova.
        text: withParagraphBreaks(
          (config.layoutTexto
            ? pdftotext(file, ["-layout", ...args])
                .split("\n")
                .map((l) => l.trim().replace(/\s+/g, " "))
                .join("\n")
            : pdftotext(file, args)
          ).replace(/[ \t]*!?FimDoTexto!?/g, ""),
          lines,
        ),
        // Faixa pode desligar a continuação ({ continua: false }) quando abre
        // com título ("Texto 6") rente à margem.
        continua: b.continua ?? Boolean(lines.continua),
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

// Bancas fora do INEP: só baixa pelo fetcher respeitoso (robots.txt, rate
// limit, User-Agent, cache em data/cache/oficial/).
async function viaFetchOficial(url, expected) {
  const { file, sha256: digest } = await fetchOficial(url);
  if (digest !== expected)
    throw new Error(
      `SHA-256 diferente do revisado para ${url}: ${digest}. A banca pode ter trocado o arquivo; revise de novo.`,
    );
  return readFile(file);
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
    // gabarito.pagina: true quando o gabarito oficial é uma página HTML (UFRGS:
    // vestibular.ufrgs.br/cv<ano>/gabaritos/), sem PDF para baixar nem SHA-256
    // estável. Só vale com formato "transcrito": as letras ficam na config.
    if (config.gabarito.pagina && config.gabarito.formato !== "transcrito")
      throw new Error('gabarito.pagina exige formato "transcrito".');
    for (const key of config.gabarito.pagina
      ? ["caderno"]
      : ["caderno", "gabarito"]) {
      files[key] = path.join(tmp, `${config.idPrefix}-${key}.pdf`);
      await writeFile(
        files[key],
        config.exame?.restricted
          ? await viaFetchOficial(config[key].url, config[key].sha256)
          : await download(config[key].url, config[key].sha256),
      );
    }
    // gabarito.paginas: [de, ate] quando o PDF traz várias versões do
    // caderno (Cesgranrio: uma página por "Gabarito N").
    const [gde, gate] = config.gabarito.paginas ?? [];
    const gabaritoFull = config.gabarito.pagina
      ? ""
      : pdftotext(files.gabarito, [
          "-layout",
          ...(gde ? ["-f", String(gde), "-l", String(gate ?? gde)] : []),
        ]);
    // gabarito.trecho: { de, ate } (regex) recorta a parte do PDF que é deste
    // caderno (Udesc: matutino e vespertino na mesma página).
    const trecho = config.gabarito.trecho;
    const gabaritoText = trecho
      ? gabaritoFull.slice(
          gabaritoFull.search(new RegExp(trecho.de)),
          trecho.ate ? gabaritoFull.search(new RegExp(trecho.ate)) : undefined,
        )
      : gabaritoFull;
    if (trecho && gabaritoFull.search(new RegExp(trecho.de)) < 0)
      throw new Error(`Trecho do gabarito não encontrado: ${trecho.de}`);
    const answers =
      config.gabarito.formato === "grade"
        ? parseGabaritoGrid(gabaritoText)
        : config.gabarito.formato === "transcrito"
          ? gabaritoTranscrito(config.gabarito)
          : config.gabarito.formato === "colunas"
            ? parseGabaritoColunas(gabaritoText, config.gabarito.segunda)
            : config.gabarito.formato === "pares"
              ? parseGabaritoPares(gabaritoText)
              : parseGabarito(gabaritoText);
    const raws = splitQuestions(
      extractPages(files.caderno, config),
      config.header ? new RegExp(config.header) : undefined,
      {
        secao: config.secao && new RegExp(config.secao),
        ignorar: (config.ignorar || []).map((r) => new RegExp(r)),
        sequencial: config.sequencial,
        variantes: config.variantes,
        textoBase: config.textoBase && new RegExp(config.textoBase, "i"),
        ultimaLetra: config.textoBase && config.letters?.at(-1),
        faixasTextoBase: config.faixasTextoBase,
        blocoInicio: (config.blocoInicio || []).map((r) => new RegExp(r)),
        descartarBlocos: (config.descartarBlocos || []).map((b) => ({
          inicio: new RegExp(b.inicio),
          ultimo: new RegExp(b.ultimo),
          fim: new RegExp(b.fim),
          ateCabecalho: Boolean(b.ateCabecalho),
        })),
        variantesEmOrdem:
          config.variantesEmOrdem &&
          [config.variantesEmOrdem].flat().map((faixa) => ({
            ...faixa,
            inicio: new RegExp(faixa.inicio),
          })),
      },
    );
    const expected = config.expectedNumbers;
    // Variantes (opção Espanhol) repetem números da principal: a sequência
    // completa é conferida só na principal, e cada variante precisa ter
    // número de questão existente e chave no gabarito.
    // Questão que só existe em variantes (UEM: 11-14 em espanhol, francês e
    // inglês) conta uma vez na sequência.
    const numbers = [
      ...new Set(
        raws
          .filter(
            (q) =>
              !q.variant ||
              !raws.some((o) => !o.variant && o.number === q.number),
          )
          .map((q) => q.number),
      ),
    ];
    for (const q of raws.filter((q) => q.variant))
      if (!(q.key in answers))
        throw new Error(`Variante ${q.key} sem resposta no gabarito.`);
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
    // Número da questão, ou número-variante ("20-es"), como na config.
    const itemKey = (item) => {
      const key = item.id.slice(config.idPrefix.length + 1);
      return /^\d+$/.test(key) ? Number(key) : key;
    };
    const items = raws.map((raw) =>
      config.questions?.[raw.key ?? raw.number]?.skip
        ? skippedQuestion(raw, config)
        : config.questions?.[raw.key ?? raw.number]?.imageOnly
          ? imageOnlyQuestion(raw, {
              config,
              answers,
              retrievedAt,
              file: files.caderno,
              tmp,
            })
          : buildQuestion(raw, { config, answers, retrievedAt }),
    );
    // Conferência independente: cada trecho precisa existir na extração da
    // página inteira em modo -raw, sem recorte de coluna.
    for (const item of items) {
      // Recorte de imagem não tem texto a conferir: a revisão é visual.
      if (item.status === "excluida" || item.imageOnly) continue;
      const page = joinHyphenated(
        pdftotext(files.caderno, [
          "-raw",
          "-f",
          // Texto-base comum pode estar em página anterior à da questão.
          String(item.provenance.textoBasePage ?? item.provenance.page),
          "-l",
          // Questão pode continuar na página seguinte.
          String(item.provenance.page + 1),
        ]).replace(
          // Numeração de parágrafo na margem (linha só com dígitos) sai no
          // meio do texto no modo -raw; a transcrição não a inclui.
          config.numeracaoNaMargem ? /^\d{1,2}\n/gm : /(?!)/,
          "",
        ),
        config.hifenizacao,
        config.hifenReal,
      );
      // limparPagina (UEM): o que a transcrição não leva e o modo -raw intercala
      // no texto (rodapé, número de linha da margem colado no início da
      // linha). Só tira texto da página de conferência; nunca o acrescenta.
      const cleaned = (config.limparPagina || []).reduce(
        (text, r) => text.replace(new RegExp(r, "gm"), "\n"),
        page,
      );
      // A conferência é do texto literal: desfaz o escape de forDisplay (a
      // URL reunida confere porque containsRun ignora espaços).
      const parts = [
        ...item.context.split("\n\n"),
        item.alternativesIntroduction,
        ...item.alternatives.map((a) => a.text),
      ].map(fromDisplay);
      for (const part of parts)
        if (
          !containsRun(cleaned, part) &&
          // trechosNaPagina: palavra que o modo -raw põe fora de ordem (letra
          // inicial de linha em outra linha de base) também parte o trecho.
          !(
            (config.paragrafoEntreColunas || config.trechosNaPagina) &&
            containsRuns(cleaned, part, config.trechosNaPagina ?? 2)
          )
        )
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
      // Chave da config: número, ou número-variante ("20-es").
      const key = itemKey(item);
      const reviewed = config.questions?.[key]?.reviewedSha256;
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
      license: exame(config).restricted
        ? "sem licença aberta: importada por decisão do autor (docs/FONTES-RESTRITAS.md)"
        : "CC BY-ND 3.0 (rodapé do portal do INEP, gov.br)",
      count: items.length,
      revisadas: items.filter((i) => i.status === "revisado").length,
      requerFigura: items
        .filter((i) => i.status === "requer-figura")
        .map((i) => itemKey(i)),
      foraDoAcervo: items
        .filter((i) => i.status !== "revisado")
        .map((i) => ({
          numero: itemKey(i),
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
