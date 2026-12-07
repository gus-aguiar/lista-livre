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
// Só na múltipla escolha (scripts/import-encceja.mjs), onde enunciado e
// alternativas são campos separados:
//
//   estilhaco   linha justificada que saiu com uma palavra por parágrafo
//               ("Assinale" / "a" / "opção" / ...), ou número de item ("I")
//               sozinho num parágrafo;
//   comando     comando partido: o enunciado começa em minúscula, ou o texto
//               de apoio termina em artigo/preposição, sem pontuação;
//   paragrafo   parágrafo do texto de apoio (ou do enunciado) partido no meio
//               da frase: o seguinte começa em minúscula, ou o anterior
//               termina em artigo/preposição/vírgula;
//   titulo      título de seção ("MICROECONOMIA") colado no fim de alternativa
//               ou do enunciado;
//   colada      texto-base (ou outro bloco) colado em alternativa: parágrafo
//               dentro dela, rótulo de texto/questão, ou tamanho muito acima
//               das outras;
//   truncada    alternativa vazia, que termina em artigo/preposição/vírgula,
//               ou igual a outra do mesmo item;
//   lacuna      figura embutida na frase que não veio ("o botão indica").
//   figura      o texto cita figura, gráfico, tirinha ou imagem ("na figura
//               precedente", "o gráfico a seguir") e o item não tem figura.
//
// Lê as configs (scripts/concursos/cebraspe/*.json e
// scripts/concursos/cebraspe-*.json), a saída de cada uma em data/sources e,
// para os recortes, o PDF do caderno no cache (scripts/fetch-oficial.mjs).
// Não escreve nada em data/: só relata.
//
//   node scripts/varredura-cebraspe.mjs            # totais por lote
//   node scripts/varredura-cebraspe.mjs --json     # relatório completo
//   node scripts/varredura-cebraspe.mjs --dir <d>  # saídas em <d>, não em data/sources
//   node scripts/varredura-cebraspe.mjs --multipla # só os lotes de múltipla escolha
//   node scripts/varredura-cebraspe.mjs --todos    # lista também os lotes sem achado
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

// ---- Múltipla escolha ----

const FUNCIONAL =
  "a|o|as|os|um|uma|de|da|do|das|dos|e|ou|que|em|na|no|nas|nos|para|por|com|ao|aos|à|às|pela|pelo|se|como|sobre|entre";
// Termina em palavra funcional (sem pontuação) ou em pontuação de continuação.
const SEM_FIM = new RegExp(`(?:^|\\s)(?:${FUNCIONAL})$|[,(–—-]$`, "i");
const FIM_DE_FRASE = /[.!?…”"»)\]]$/;
// Título de seção colado: depois do fim da frase, só palavras em caixa alta
// (8+ letras ao todo), ou três ou mais palavras em caixa alta no fim.
const TITULO =
  /[.!?…”"»)]\s+((?:[A-ZÀ-Ý]{2,}[\s,–-]*)+)$|(?:^|\s)((?:[A-ZÀ-Ý]{2,}\s+){2,}[A-ZÀ-Ý]{2,})$/;
const ROTULO = /\bTexto \d+A\d|\bQUESTÃO \d|\bQuestão \d+\b|Espaço livre/;
// Substantivo que anuncia uma figura embutida, seguido direto de verbo ou
// pontuação: o ícone não veio.
const LACUNA =
  /\b(?:botão|ícone|símbolo)\s+(?:indica|representa|é|serve|permite|tem|,|\.|;)/i;

// Remissão a uma figura da prova. Tabela e quadro ficam de fora: costumam
// vir transcritos como texto.
const CITA_FIGURA =
  /\b(?:figuras?|gráficos?|imagem|imagens|ilustraç(?:ão|ões)|tirinha|charge|cartum|mapa|esquema|fotografia|foto|diagrama|infográfico)\s+(?:precedentes?|a seguir|abaixo|acima|seguintes?|anterior(?:es)?|apresentad[oa]s?|mostrad[oa]s?|ilustrad[oa]s?|representad[oa]s?)\b|\b(?:n[oa]s?|d[oa]s?|pel[oa]s?)\s+(?:figuras?|gráficos?|tirinha|charge|cartum|imagem)\b(?!\s+de\b)/i;

const paragrafosCrus = (text) =>
  String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

// Três ou mais parágrafos seguidos de até duas palavras, ou o número de um
// item ("I") sozinho num parágrafo, separado do texto do item.
export function estilhacado(text) {
  let seguidos = 0;
  for (const p of paragrafosCrus(text)) {
    if (/^[IVX]{1,4}$/.test(p)) return true;
    seguidos = p.split(/\s+/).length <= 2 ? seguidos + 1 : 0;
    if (seguidos >= 3) return true;
  }
  return false;
}

// Comando partido entre o texto de apoio e o enunciado.
export function comandoPartido(context, intro) {
  const i = String(intro || "").trim();
  if (/^[a-zà-ÿ]/.test(i)) return "enunciado começa em minúscula";
  const ultimo = paragrafosCrus(context).at(-1);
  // Linha de lista ("IV gerenciar a ata") e código não terminam em ponto.
  if (ultimo && !/\n/.test(ultimo) && SEM_FIM.test(ultimo))
    return "texto de apoio termina sem fechar a frase";
  return null;
}

// Parágrafos partidos no meio da frase dentro de um mesmo campo. Linha de
// lista ou de código (quebra simples dentro do parágrafo) não conta, nem
// parágrafo que abre com reticências ou é continuação de citação.
export function paragrafosPartidos(text) {
  const ps = paragrafosCrus(text);
  const achados = [];
  for (let i = 1; i < ps.length; i++) {
    const antes = ps[i - 1];
    const depois = ps[i];
    if (/\n/.test(antes) || /\n/.test(depois)) continue;
    if (FIM_DE_FRASE.test(antes) || /[:;]$/.test(antes)) continue;
    if (/^[a-zà-ÿ]/.test(depois) || SEM_FIM.test(antes))
      achados.push(`${antes.slice(-40)} ¶ ${depois.slice(0, 40)}`);
  }
  return achados;
}

export function tituloColado(text) {
  const t = String(text || "").trim();
  const m = t.match(TITULO);
  if (!m) return null;
  const titulo = (m[1] ?? m[2]).trim();
  // O texto todo em caixa alta (sigla, comando SQL) não é título colado.
  if (titulo.replace(/[^A-ZÀ-Ý]/g, "").length < 8) return null;
  if (!/[a-zà-ÿ]/.test(t.slice(0, t.length - titulo.length))) return null;
  return titulo;
}

// Motivos pelos quais uma alternativa parece trazer outro bloco, ou vir
// cortada. `todas`: os textos das alternativas do item.
export function alternativaSuspeita(text, todas) {
  const t = String(text || "").trim();
  const motivos = { colada: [], truncada: [] };
  if (!t) motivos.truncada.push("vazia");
  else if (SEM_FIM.test(t)) motivos.truncada.push("termina sem fechar");
  if (t && todas.filter((o) => o.trim() === t).length > 1)
    motivos.truncada.push("igual a outra alternativa");
  if (/\n\s*\n/.test(t)) motivos.colada.push("parágrafo dentro");
  if (ROTULO.test(t)) motivos.colada.push("rótulo de texto ou questão");
  const tamanhos = todas.map((o) => o.trim().length).sort((a, b) => a - b);
  const mediana = tamanhos[tamanhos.length >> 1] ?? 0;
  if (t.length > 2.5 * mediana + 120)
    motivos.colada.push(`${t.length} caracteres, mediana ${mediana}`);
  return motivos;
}

export const CATEGORIAS_MULTIPLA = [
  "estilhaco",
  "comando",
  "paragrafo",
  "titulo",
  "colada",
  "truncada",
  "lacuna",
  "figura",
];

// Varre os itens de um lote de múltipla escolha. Recorte (imageOnly) não tem
// texto: fica para a regra `recorte`.
export function varrerMultipla(items) {
  const achados = Object.fromEntries(CATEGORIAS_MULTIPLA.map((k) => [k, []]));
  for (const it of items) {
    if (it.imageOnly || it.status === "excluida") continue;
    const n = it.number ?? it.index;
    const base = { id: it.id, n };
    const intro = it.alternativesIntroduction || "";
    const alts = (it.alternatives || []).map((a) => a.text || "");
    if (estilhacado(it.context) || estilhacado(intro))
      achados.estilhaco.push(base);
    const comando = comandoPartido(it.context, intro);
    if (comando) achados.comando.push({ ...base, motivo: comando });
    const cita = `${it.context || ""} ${intro}`.match(CITA_FIGURA);
    // Só o que está publicado: item fora do acervo por figura já foi visto.
    if (
      cita &&
      it.status === "revisado" &&
      !(it.figures || []).length &&
      !(it.files || []).length
    )
      achados.figura.push({ ...base, cita: cita[0] });
    const partidos = [
      ...paragrafosPartidos(it.context),
      ...paragrafosPartidos(intro),
    ];
    if (partidos.length) achados.paragrafo.push({ ...base, onde: partidos });
    const campos = [
      ["enunciado", intro],
      ...it.alternatives.map((a) => [`alternativa ${a.letter}`, a.text || ""]),
    ];
    for (const [campo, t] of campos) {
      const titulo = tituloColado(t);
      if (titulo) achados.titulo.push({ ...base, campo, titulo });
      // No enunciado, a frase pode vir do texto de apoio ("o botão" / "indica").
      const frase =
        campo === "enunciado"
          ? `${it.context || ""} ${t}`.replace(/\s+/g, " ")
          : t;
      if (LACUNA.test(frase)) achados.lacuna.push({ ...base, campo });
      if (campo === "enunciado") continue;
      const m = alternativaSuspeita(t, alts);
      for (const k of ["colada", "truncada"])
        if (m[k].length) achados[k].push({ ...base, campo, motivos: m[k] });
    }
  }
  return achados;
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
  const multipla = !configPath.includes(`${path.sep}cebraspe${path.sep}`);
  return {
    ...lote,
    formato: multipla ? "multipla-escolha" : "certo-errado",
    itens: items.length,
    recortes: comRecorte,
    ...achados,
    ...(multipla ? varrerMultipla(items) : {}),
  };
}

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const todos = args.includes("--todos");
  const so = args.includes("--multipla")
    ? "multipla-escolha"
    : args.includes("--certo-errado")
      ? "certo-errado"
      : null;
  const d = args.indexOf("--dir");
  const dir =
    d >= 0 ? path.resolve(args[d + 1]) : path.join(root, "data", "sources");
  const lotes = [];
  for (const c of await configsCebraspe()) {
    const multipla = !c.includes(`${path.sep}cebraspe${path.sep}`);
    if (so && multipla !== (so === "multipla-escolha")) continue;
    lotes.push(await varrerLote(c, dir));
  }
  if (json) {
    console.log(JSON.stringify(lotes, null, 1));
    return;
  }
  const colunas = [
    "recorte",
    "referencia",
    "credito",
    "marcador",
    ...CATEGORIAS_MULTIPLA,
  ];
  const tot = Object.fromEntries(
    ["itens", "recortes", ...colunas].map((k) => [k, 0]),
  );
  const quantos = (l, k) =>
    typeof l[k] === "number"
      ? l[k]
      : new Set((l[k] || []).map((x) => x.n)).size;
  console.log(["lote", "itens", "recortes", ...colunas].join("\t"));
  const ids = (l) =>
    colunas
      .filter((k) => l[k]?.length)
      .map((k) => `${k}: ${[...new Set(l[k].map((x) => x.n))].join(",")}`)
      .join(" | ");
  for (const l of lotes) {
    if (l.erro) {
      console.log(`${l.lote}\t${l.erro}`);
      continue;
    }
    for (const k of Object.keys(tot)) tot[k] += quantos(l, k);
    if (todos || ids(l))
      console.log(
        [
          l.lote,
          l.itens,
          l.recortes,
          ...colunas.map((k) => (l[k] ? quantos(l, k) : "-")),
          ids(l),
        ].join("\t"),
      );
  }
  console.log(
    [`TOTAL (${lotes.length} lotes)`, ...Object.values(tot)].join("\t"),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
