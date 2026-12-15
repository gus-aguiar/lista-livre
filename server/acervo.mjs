// Carga do acervo (bank.json -> SQLite) num arquivo à parte, conferido antes de
// assumir. Roda numa thread própria (server/acervo-worker.mjs): enquanto isso o
// acervo antigo segue atendendo, e uma falha aqui não chega até ele.
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import {
  closeSync,
  existsSync,
  fsyncSync,
  openSync,
  readSync,
  renameSync,
  rmSync,
  statSync,
} from "node:fs";
import { hasFigure, normalize } from "./texto.mjs";

// Colunas de filtro: contar e filtrar sem abrir o JSON de cada questão.
export const FILTER_COLUMNS = {
  f_level: "TEXT",
  f_source: "TEXT",
  f_banca: "TEXT",
  f_orgao: "TEXT",
  f_cargo: "TEXT",
  f_exam_nome: "TEXT",
  f_figura: "INTEGER NOT NULL DEFAULT 0",
  f_restricted: "INTEGER NOT NULL DEFAULT 0",
  // Ordem da questão dentro da prova (ORDER BY da busca).
  f_index: "INTEGER",
};

// Identidade do acervo: arquivo, fontes habilitadas e versão da carga (o
// sufixo). Mudou qualquer um, recarrega.
export function assinatura(dataPath, enabled) {
  const { size, mtimeMs } = statSync(dataPath);
  return `${dataPath}:${size}:${mtimeMs}:${[...enabled].sort().join(",")}:v2`;
}
export const arquivoDe = (sig) =>
  `acervo-${createHash("sha256").update(sig).digest("hex").slice(0, 16)}.sqlite`;
export const meta = (db, key) =>
  db.prepare("SELECT value FROM metadata WHERE key=?").get(key)?.value;

// Tempo e memória de cada etapa, para uma falha se explicar pelo log.
export function cronometro(escreve = console.log) {
  const inicio = performance.now();
  let antes = inicio;
  const s = (ms) => `${(ms / 1000).toFixed(1)} s`;
  return (etapa, extra = "") => {
    const agora = performance.now();
    escreve(
      `[acervo] ${etapa}: ${s(agora - antes)} (total ${s(agora - inicio)}, memória ${Math.round(process.memoryUsage.rss() / 1048576)} MB)${extra && ` ${extra}`}`,
    );
    antes = agora;
  };
}

// Um item por vez: o arquivo inteiro em memória passa dos 256 MB do contêiner
// e a carga vai parar no swap.
export function* itensDoJson(path) {
  const fd = openSync(path, "r");
  const buf = Buffer.allocUnsafe(1 << 18);
  let depth = 0;
  let inString = false;
  let escaped = false;
  let parts = [];
  try {
    for (let n; (n = readSync(fd, buf, 0, buf.length, null)) > 0;) {
      let start = depth > 1 ? 0 : -1;
      for (let i = 0; i < n; i++) {
        const c = buf[i];
        if (inString) {
          if (escaped) escaped = false;
          else if (c === 92) escaped = true;
          else if (c === 34) inString = false;
        } else if (c === 34) inString = true;
        else if (c === 123 || c === 91) {
          if (depth === 0 && c !== 91)
            throw new Error("O acervo precisa ser um array.");
          if (++depth === 2) start = i;
        } else if (c === 125 || c === 93) {
          if (--depth === 1) {
            parts.push(Buffer.from(buf.subarray(start, i + 1)));
            yield JSON.parse(Buffer.concat(parts).toString("utf8"));
            parts = [];
            start = -1;
          }
        }
      }
      if (start >= 0) parts.push(Buffer.from(buf.subarray(start, n)));
    }
    if (depth !== 0) throw new Error("Acervo truncado.");
  } finally {
    closeSync(fd);
  }
}

// Preenche um banco vazio. Devolve o que a conferência usa.
export function carrega(db, { dataPath, enabled, sig, etapa = () => {} }) {
  db.exec(`CREATE TABLE metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE questions (id TEXT PRIMARY KEY, year INTEGER, discipline TEXT, payload TEXT NOT NULL);
    CREATE VIRTUAL TABLE question_search USING fts5(id UNINDEXED, text, tokenize='unicode61 remove_diacritics 2');
    CREATE TABLE question_tags (id TEXT NOT NULL, tag TEXT NOT NULL, PRIMARY KEY (tag, id)) WITHOUT ROWID;
    CREATE TABLE question_filters (id TEXT PRIMARY KEY, year INTEGER, discipline TEXT, ${Object.entries(
      FILTER_COLUMNS,
    )
      .map(([col, type]) => `${col} ${type}`)
      .join(", ")});`);
  const insert = db.prepare(
    "INSERT INTO questions (id, year, discipline, payload) VALUES (?, ?, ?, ?)",
  );
  const search = db.prepare(
    "INSERT INTO question_search (id,text) VALUES (?,?)",
  );
  const allowed = new Set(enabled);
  const amostra = [];
  let total = 0;
  db.exec("BEGIN");
  for (const item of existsSync(dataPath) ? itensDoJson(dataPath) : []) {
    if (item.rights?.restricted && !allowed.has(item.source)) continue;
    // Sem o texto-base não dá para responder: fica fora até ser recuperada.
    if (item.incomplete) continue;
    const question = {
      ...item,
      id: String(item.id),
      hasFigure: hasFigure(item),
    };
    const payload = JSON.stringify(question);
    insert.run(
      question.id,
      Number(question.year) || null,
      question.discipline || "",
      payload,
    );
    search.run(
      question.id,
      normalize(
        [
          question.title,
          question.context,
          question.alternativesIntroduction,
          question.discipline,
          ...(question.tags || []),
          ...(question.alternatives || []).map((a) => a.text),
        ]
          .filter(Boolean)
          .join(" "),
      ),
    );
    if (total++ % 500 === 0) amostra.push([question.id, payload]);
  }
  etapa("questões e busca", `${total} questões`);
  db.exec(`INSERT INTO question_filters (id, year, discipline, ${Object.keys(FILTER_COLUMNS).join(", ")})
      SELECT id, year, discipline,
        json_extract(payload, '$.level'),
        json_extract(payload, '$.source'),
        json_extract(payload, '$.exam.banca'),
        json_extract(payload, '$.exam.orgao'),
        json_extract(payload, '$.exam.cargo'),
        lower(coalesce(json_extract(payload, '$.exam.nome'), '')),
        coalesce(json_extract(payload, '$.hasFigure'), 0),
        coalesce(json_extract(payload, '$.rights.restricted'), 0),
        CAST(json_extract(payload, '$.index') AS INTEGER)
      FROM questions;
    INSERT OR IGNORE INTO question_tags (id, tag)
      SELECT questions.id, t.value FROM questions, json_each(questions.payload, '$.tags') AS t
      WHERE t.type = 'text';
    CREATE INDEX question_tags_id ON question_tags(id);`);
  db.prepare("INSERT INTO metadata VALUES ('source', ?), ('filters', ?)").run(
    sig,
    `${sig}:f1`,
  );
  db.exec("COMMIT");
  etapa("filtros e assuntos");
  return { total, amostra };
}

// Reabre o arquivo e confere contra o que saiu do bank.json.
function confere(file, { total, amostra }, minimo) {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const n = (table) =>
      db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
    const totais = ["questions", "question_filters", "question_search"].map(n);
    if (!total || totais.some((t) => t !== total))
      throw new Error(`total não confere: ${total} lidas, ${totais} gravadas`);
    if (total < minimo)
      throw new Error(`só ${total} questões, esperado ao menos ${minimo}`);
    const get = db.prepare("SELECT payload FROM questions WHERE id=?");
    const busca = db.prepare(
      "SELECT COUNT(*) AS n FROM question_search WHERE question_search MATCH 'text:questao'",
    );
    for (const [id, payload] of amostra)
      if (get.get(id)?.payload !== payload)
        throw new Error(`a questão ${id} não confere`);
    busca.get();
    const check = db.prepare("PRAGMA quick_check(1)").get().quick_check;
    if (check !== "ok") throw new Error(`arquivo corrompido: ${check}`);
  } finally {
    db.close();
  }
}

// Monta em <destino>.tmp, confere e só então dá o nome definitivo.
export function montaArquivo({
  dataPath,
  enabled,
  destino,
  sig,
  minimo = 1,
  escreve,
}) {
  const etapa = cronometro(escreve);
  const tmp = `${destino}.tmp`;
  // Sobra de uma carga interrompida (o diário antigo estragaria o arquivo novo).
  const apaga = () => {
    for (const f of [tmp, `${tmp}-journal`]) rmSync(f, { force: true });
  };
  apaga();
  try {
    let lido;
    const db = new DatabaseSync(tmp);
    try {
      // Arquivo descartável até o rename: sem diário e com pouco cache.
      db.exec(
        "PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA cache_size=-8000; PRAGMA temp_store=FILE;",
      );
      lido = carrega(db, { dataPath, enabled, sig, etapa });
    } finally {
      db.close();
    }
    confere(tmp, lido, minimo);
    etapa("conferência", `${lido.amostra.length} questões comparadas`);
    const fd = openSync(tmp, "r+");
    fsyncSync(fd);
    closeSync(fd);
    renameSync(tmp, destino);
    etapa("gravação em disco");
    return lido.total;
  } catch (error) {
    apaga();
    etapa("FALHOU", error.message);
    throw error;
  }
}
