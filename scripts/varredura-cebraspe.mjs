// Varredura dos lotes Cebraspe já importados (data/sources) atrás dos defeitos
// achados na conferência do PF 2018 (PR #147):
//
//   recorte     recorte (imageOnly) que traz cabeçalho, rodapé ou tarja de
//               bloco da página: texto de margem dentro da caixa, ou faixa
//               cheia (barra cinza) na zona de margem da página;
//   referencia  texto de apoio com a referência bibliográfica partida em dois
//               parágrafos, ou com o comando colado no parágrafo da referência;
//   credito     item (ou alternativa) que traz crédito de figura ou de texto
//               ("Internet: <...>", "(com adaptações)"): é de outro bloco;
//   marcador    marcador invisível de diagramação ("FimDoTexto") no texto.
//
// Lê as configs (scripts/concursos/cebraspe/*.json e
// scripts/concursos/cebraspe-*.json), a saída de cada uma em data/sources e,
// para os recortes, o PDF do caderno no cache (scripts/fetch-oficial.mjs).
// Não escreve nada em data/: só relata.
//
//   node scripts/varredura-cebraspe.mjs            # totais por lote
//   node scripts/varredura-cebraspe.mjs --json     # relatório completo
//   node scripts/varredura-cebraspe.mjs --dir <d>  # saídas em <d>, não em data/sources
//
// O que a regra NÃO vê está em docs/FONTES-RESTRITAS.md (Varredura).
import { execFileSync } from "node:child_process";
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { fetchOficial } from "./fetch-oficial.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Crédito de texto ou de figura como o Cebraspe escreve.
const CREDITO =
  /Internet:\s*<[^>\n]+>(?:\s*\([^)\n]*\))?\.?|\((?:com adaptações|adaptado|fragmento|tradução livre[^)\n]*)\)\.?/gi;

// Marcador de diagramação do Cebraspe, invisível na página (texto branco).
const MARCADOR = /!?FimDoTexto!?/;

const paragrafos = (text) =>
  String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

const palavras = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const fimDoUltimoCredito = (p) => {
  let fim = -1;
  for (const m of p.matchAll(CREDITO)) fim = m.index + m[0].length;
  return fim;
};

// referencia: { partida, comandoColado } para um texto de apoio.
// - comandoColado: depois do último crédito de um parágrafo ainda há frase
//   (4+ palavras): o comando ("Considerando o texto...") ficou no parágrafo
//   da referência.
// - partida: o parágrafo que termina a referência começa em minúscula, ou o
//   anterior é curto e não termina em pontuação de fim: a referência foi
//   quebrada no meio.
export function referenciaNoContexto(context) {
  const ps = paragrafos(context);
  let partida = false;
  let comandoColado = false;
  ps.forEach((p, i) => {
    const fim = fimDoUltimoCredito(p);
    if (fim < 0) return;
    // "(Internet: <...>)" entre parênteses no meio da frase é citação do
    // próprio comando, não referência do texto.
    const citacao = /\(\s*Internet:\s*<[^>]+>\s*\)/i.test(p);
    if (!citacao && palavras(p.slice(fim)) >= 4) comandoColado = true;
    const antes = ps[i - 1];
    if (antes === undefined) return;
    // Só conta quando o crédito fecha o começo do parágrafo: o resto da
    // referência, e não um texto inteiro com o crédito no fim.
    const cabeca = p.slice(0, fim);
    if (palavras(cabeca) > 40 || fimDoUltimoCredito(antes) >= 0) return;
    const continua = /^[a-zà-ÿ]/.test(p);
    const semFim = antes.length < 200 && !/[.!?…:;”"»)\]]$/.test(antes);
    if (continua || semFim) partida = true;
  });
  return { partida, comandoColado };
}

// credito: o crédito achado no texto de um item, ou null. `onde` diz se ele
// fecha o item ("fim") ou se há texto depois ("meio").
export function creditoNoItem(text) {
  const t = String(text || "")
    .replace(/\s+/g, " ")
    .trim();
  const ms = [...t.matchAll(CREDITO)];
  if (!ms.length) return null;
  const m = ms.at(-1);
  const resto = t.slice(m.index + m[0].length).trim();
  return { credito: m[0], onde: resto ? "meio" : "fim" };
}

// Faixas cheias de um recorte em tons de cinza: sequências de linhas em que
// quase toda a largura é não-branca (barra do rodapé, tarja de bloco, fio do
// cabeçalho). Devolve [{ y0, y1, tom }] em pixels do recorte.
export function faixasCheias(
  { width, height, data },
  { cobertura = 0.85, claro = 235, minimo = 3 } = {},
) {
  const faixas = [];
  let inicio = -1;
  let soma = 0;
  let n = 0;
  const fecha = (fim) => {
    if (inicio >= 0 && fim - inicio >= minimo)
      faixas.push({ y0: inicio, y1: fim, tom: Math.round(soma / n) });
    inicio = -1;
    soma = 0;
    n = 0;
  };
  for (let y = 0; y < height; y++) {
    let escuros = 0;
    let s = 0;
    for (let x = 0; x < width; x++) {
      const v = data[y * width + x];
      if (v < claro) {
        escuros++;
        s += v;
      }
    }
    if (escuros >= cobertura * width) {
      if (inicio < 0) inicio = y;
      soma += s;
      n += escuros;
    } else fecha(y);
  }
  fecha(height);
  return faixas;
}

// PGM binário (P5, 8 bits) como o pdftoppm -gray escreve.
export function lerPgm(buf) {
  const m = buf
    .subarray(0, 64)
    .toString("latin1")
    .match(/^P5\s+(\d+)\s+(\d+)\s+(\d+)\s/);
  if (!m) throw new Error("PGM inválido.");
  const width = Number(m[1]);
  const height = Number(m[2]);
  return { width, height, data: buf.subarray(m[0].length) };
}

const DPI = 100;
const PT = DPI / 72;
// Faixa de margem: até onde vão o cabeçalho e o rodapé da página (pontos).
export const MARGEM = 60;
// Faixa mais fina que isto (pontos) é fio de separação, não barra.
const ESPESSURA = 2;

function pgmDoRecorte(file, { page, x, y, w, h }) {
  const px = (v) => String(Math.round(v * PT));
  return lerPgm(
    execFileSync(
      "pdftoppm",
      [
        "-gray",
        "-r",
        String(DPI),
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
        file,
      ],
      { maxBuffer: 64 * 1024 * 1024 },
    ),
  );
}

function textoDoRecorte(file, { page, x, y, w, h }) {
  const n = (v) => String(Math.round(v));
  return execFileSync(
    "pdftotext",
    [
      "-layout",
      "-f",
      String(page),
      "-l",
      String(page),
      "-x",
      n(x),
      "-y",
      n(y),
      "-W",
      n(w),
      "-H",
      n(h),
      "-r",
      "72",
      file,
      "-",
    ],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
}

const alturas = new Map();
function alturaDaPagina(file, page) {
  const k = `${file}#${page}`;
  if (!alturas.has(k)) {
    const out = execFileSync(
      "pdfinfo",
      ["-f", String(page), "-l", String(page), file],
      { encoding: "utf8" },
    );
    const m = out.match(/Page\s+\d+\s+size:\s+[\d.]+\s+x\s+([\d.]+)/);
    alturas.set(k, m ? Number(m[1]) : 842);
  }
  return alturas.get(k);
}

// Linhas de cabeçalho/rodapé/tarja: as que a config manda descartar do texto
// (dropLines no certo/errado, ignorar na múltipla escolha).
export const linhasDeMargem = (text, regexes) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && regexes.some((re) => re.test(l)));

// recorte: motivos pelos quais a caixa traz margem da página.
// `faixaNaMargem`: barra cheia (rodapé, tarja de bloco, linha de cabeçalho de
//   tabela) dentro da zona de margem, topo ou pé, da página;
// `textoDeMargem`: linha de cabeçalho/rodapé/tarja (as que a config descarta
//   do texto) dentro da parte da caixa que cai na zona de margem.
// Faixa cheia também é linha de cabeçalho de tabela sombreada: o achado é
// suspeita, e quem decide é o olho (imageOnly.margemConferida: true).
export function margemNoRecorte(file, box, regexes, alturaPagina) {
  const motivos = [];
  const ph = alturaPagina ?? alturaDaPagina(file, box.page);
  const fim = box.y + box.h;
  const zonas = [
    [box.y, Math.min(fim, MARGEM)],
    [Math.max(box.y, ph - MARGEM), fim],
  ].filter(([y0, y1]) => y1 - y0 >= 1);
  const linhas = zonas.flatMap(([y0, y1]) =>
    linhasDeMargem(
      textoDoRecorte(file, { ...box, y: y0, h: y1 - y0 }),
      regexes,
    ),
  );
  if (linhas.length) motivos.push({ tipo: "textoDeMargem", linhas });
  for (const f of faixasCheias(pgmDoRecorte(file, box))) {
    const y0 = box.y + f.y0 / PT;
    const y1 = box.y + f.y1 / PT;
    if (y1 - y0 < ESPESSURA) continue;
    if (y0 < MARGEM || y1 > ph - MARGEM)
      motivos.push({
        tipo: "faixaNaMargem",
        de: Math.round(y0),
        ate: Math.round(y1),
        tom: f.tom,
      });
  }
  return motivos;
}

export async function configsCebraspe(base = root) {
  const dir = path.join(base, "scripts", "concursos");
  const ce = (await readdir(path.join(dir, "cebraspe")))
    .filter((f) => f.endsWith(".json"))
    .map((f) => path.join(dir, "cebraspe", f));
  const mc = (await readdir(dir))
    .filter((f) => /^cebraspe-.*\.json$/.test(f))
    .map((f) => path.join(dir, f));
  return [...ce, ...mc].sort();
}

// Varre os itens de um lote. `margem(item, box)` devolve os motivos do
// recorte (injetável nos testes); sem ela, os recortes não são examinados.
export function varrerItens(items, { margem } = {}) {
  const achados = { recorte: [], referencia: [], credito: [], marcador: [] };
  const vistos = new Map(); // contexto repetido no grupo: analisa uma vez
  for (const it of items) {
    const n = it.number ?? it.index;
    if (it.imageOnly) {
      if (!margem) continue;
      const motivos = (it.figures || []).flatMap((box, k) =>
        margem(it, box).map((m) => ({ recorte: k + 1, ...m })),
      );
      if (motivos.length) achados.recorte.push({ id: it.id, n, motivos });
      continue;
    }
    const tudo = [
      it.context,
      it.alternativesIntroduction,
      ...(it.alternatives || []).map((a) => a.text),
    ].join("\n");
    if (MARCADOR.test(tudo)) achados.marcador.push({ id: it.id, n });
    if (it.context) {
      if (!vistos.has(it.context))
        vistos.set(it.context, referenciaNoContexto(it.context));
      const r = vistos.get(it.context);
      if (r.partida || r.comandoColado)
        achados.referencia.push({ id: it.id, n, ...r });
    }
    const textos = [
      ["enunciado", it.alternativesIntroduction],
      ...(it.format === "certo-errado"
        ? []
        : (it.alternatives || []).map((a) => [
            `alternativa ${a.letter}`,
            a.text,
          ])),
    ];
    for (const [campo, t] of textos) {
      const c = creditoNoItem(t);
      if (c) achados.credito.push({ id: it.id, n, campo, ...c });
    }
  }
  return achados;
}

async function varrerLote(configPath, dir) {
  const config = JSON.parse(await readFile(configPath, "utf8"));
  const saida = path.join(dir, `${config.idPrefix}.json`);
  const lote = {
    lote: config.idPrefix,
    config: path.relative(root, configPath),
  };
  if (!existsSync(saida)) return { ...lote, erro: "sem saída em data/sources" };
  const { items } = JSON.parse(await readFile(saida, "utf8"));
  const regexes = (config.dropLines || config.ignorar || []).map(
    (s) => new RegExp(s),
  );
  const comRecorte = items.filter((i) => i.imageOnly).length;
  let file = null;
  if (comRecorte) file = (await fetchOficial(config.caderno.url)).file;
  const achados = varrerItens(items, {
    margem: file
      ? (it, box) =>
          // Faixa já olhada e marcada como conteúdo da prova não é achado.
          config.questions?.[it.number ?? it.index]?.imageOnly?.margemConferida
            ? []
            : margemNoRecorte(file, box, regexes, config.page?.h)
      : undefined,
  });
  return {
    ...lote,
    formato: configPath.includes(`${path.sep}cebraspe${path.sep}`)
      ? "certo-errado"
      : "multipla-escolha",
    itens: items.length,
    recortes: comRecorte,
    ...achados,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const d = args.indexOf("--dir");
  const dir =
    d >= 0 ? path.resolve(args[d + 1]) : path.join(root, "data", "sources");
  const lotes = [];
  for (const c of await configsCebraspe()) lotes.push(await varrerLote(c, dir));
  if (json) {
    console.log(JSON.stringify(lotes, null, 1));
    return;
  }
  const tot = {
    itens: 0,
    recortes: 0,
    recorte: 0,
    referencia: 0,
    credito: 0,
    marcador: 0,
  };
  console.log("lote\titens\trecortes\trecorte\treferencia\tcredito\tmarcador");
  const ids = (l) =>
    ["recorte", "referencia", "credito", "marcador"]
      .filter((k) => l[k].length)
      .map((k) => `${k}: ${l[k].map((x) => x.n).join(",")}`)
      .join(" | ");
  for (const l of lotes) {
    if (l.erro) {
      console.log(`${l.lote}\t${l.erro}`);
      continue;
    }
    for (const k of Object.keys(tot))
      tot[k] += typeof l[k] === "number" ? l[k] : l[k].length;
    if (ids(l))
      console.log(
        [
          l.lote,
          l.itens,
          l.recortes,
          l.recorte.length,
          l.referencia.length,
          l.credito.length,
          l.marcador.length,
          ids(l),
        ].join("\t"),
      );
  }
  console.log(
    `TOTAL (${lotes.length} lotes)\t${tot.itens}\t${tot.recortes}\t${tot.recorte}\t${tot.referencia}\t${tot.credito}\t${tot.marcador}`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
