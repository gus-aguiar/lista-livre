import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync, readFileSync, statSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import { rules as tagRules } from "./tags.mjs";
import { direitosDaFonte, FONTES_ABERTAS } from "./fontes-direitos.mjs";

export const normalize = (value) =>
  String(value ?? "")
    // Expoente e índice: "e<sup>0,3</sup>" se busca como "e0,3".
    .replace(/<\/?su[bp]>/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
// enabledRestricted: fontes restritas (rights.restricted) que podem ser
// indexadas. As demais restritas nem entram no banco: não aparecem em busca,
// estatística, questão por id nem lista.
// Filtros da busca: cada um é uma expressão SQL sobre a linha de questions.
export const FACETS = {
  level: "f_level",
  discipline: "discipline",
  year: "year",
  source: "f_source",
  banca: "f_banca",
  orgao: "f_orgao",
  cargo: "f_cargo",
};
// Tags que não são assunto: área e nome de prova/banca.
const NOT_ASSUNTO =
  /^(?:enem|encceja|enade|revalida|fuvest|unicamp|oab|poscomp|cebraspe|cesgranrio|fgv|upe)$/;
// Hashtag de assunto é kebab-case sem espaço, barra nem dígito; nome de prova
// ("banco do brasil 01/2022", "ssa 1") tem.
const ASSUNTO_EXCLUDE = (tag) =>
  NOT_ASSUNTO.test(tag) || tag.length < 3 || /[\s/\d]/.test(tag);

// Ordem das provas no resultado: ENEM, vestibulares, ENCCEJA, demais.
const GROUP =
  "CASE f_source WHEN 'enem-dev' THEN 0 WHEN 'fuvest' THEN 1 WHEN 'unicamp' THEN 1 WHEN 'inep-encceja' THEN 2 ELSE 3 END";
const GROUP_OF = { "enem-dev": 0, fuvest: 1, unicamp: 1, "inep-encceja": 2 };
// Fontes abertas do registro, como lista SQL. Os ids vêm do código, nunca do
// pedido.
const ABERTAS_SQL = FONTES_ABERTAS.map((id) => `'${id}'`).join(",");
// WHERE dos filtros recebidos; `skip` deixa um filtro de fora (para contar as
// opções do próprio menu).
export function filterWhere(params = {}, skip) {
  const w = [];
  const a = [];
  for (const [key, expr] of Object.entries(FACETS)) {
    const value = params[key];
    if (!value || key === skip) continue;
    w.push(`${expr} = ?`);
    a.push(key === "year" ? Number(value) : String(value));
  }
  // figura=1: só questões com figura (campo hasFigure, calculado na carga).
  if (String(params.figura) === "1" && skip !== "figura")
    w.push("f_figura = 1");
  // classe=aberta|restrita: classe de direitos (server/fontes-direitos.mjs).
  // Aberta exige as duas coisas: fonte registrada como aberta e questão sem
  // rights.restricted.
  if (params.classe === "aberta" || params.classe === "restrita") {
    const aberta = `(f_restricted = 0 AND ${FACETS.source} IN (${ABERTAS_SQL}))`;
    w.push(params.classe === "aberta" ? aberta : `NOT ${aberta}`);
  }
  if (params.assunto && skip !== "assunto") {
    w.push("questions.id IN (SELECT id FROM question_tags WHERE tag = ?)");
    a.push(String(params.assunto));
  }
  return [w.length ? `AND ${w.join(" AND ")}` : "", a];
}

// Questão com figura: arquivo anexo, imagem no texto ou numa alternativa, ou
// item que é só imagem. A imagem de erro da ENEM API não conta.
const IMAGE = /!\[[^\]]*\]\((?!https:\/\/enem\.dev\/broken-image)/;
export function hasFigure(item) {
  const alternatives = item.alternatives || [];
  return Boolean(
    (item.files || []).length ||
    item.imageOnly ||
    alternatives.some((a) => a.file) ||
    IMAGE.test(
      [
        item.context,
        item.alternativesIntroduction,
        ...alternatives.map((a) => a.text),
      ].join(" "),
    ),
  );
}

export function createStore({ dbPath, dataPath, enabledRestricted = [] }) {
  const enabled = new Set(enabledRestricted);
  if (dbPath !== ":memory:") mkdirSync(dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS questions (id TEXT PRIMARY KEY, year INTEGER, discipline TEXT, payload TEXT NOT NULL);
    CREATE VIRTUAL TABLE IF NOT EXISTS question_search USING fts5(id UNINDEXED, text, tokenize='unicode61 remove_diacritics 2');
    CREATE INDEX IF NOT EXISTS questions_filter ON questions(discipline, year);
    CREATE TABLE IF NOT EXISTS question_tags (id TEXT NOT NULL, tag TEXT NOT NULL, PRIMARY KEY (tag, id)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS question_tags_id ON question_tags(id);
    CREATE TABLE IF NOT EXISTS lists (id TEXT PRIMARY KEY, payload TEXT NOT NULL, updatedAt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS metrics (day TEXT NOT NULL, event TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, event));`);
  // Filtros em tabela própria (question_filters), derivada de questions: contar e filtrar não
  // abre mais o JSON de cada questão (era o que levava 30-60 s em prod).
  const FILTER_COLUMNS = {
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
  const columns = db
    .prepare("PRAGMA table_info(questions)")
    .all()
    .map((c) => c.name);
  // A versão 234b43d criou colunas f_* em questions. O código anterior insere
  // por posição e quebraria com elas: a tabela volta às 4 colunas originais.
  if (columns.some((c) => c.startsWith("f_"))) {
    db.exec("BEGIN");
    try {
      db.exec(`CREATE TABLE questions_4col (id TEXT PRIMARY KEY, year INTEGER, discipline TEXT, payload TEXT NOT NULL);
        INSERT INTO questions_4col SELECT id, year, discipline, payload FROM questions;
        DROP TABLE questions;
        ALTER TABLE questions_4col RENAME TO questions;
        CREATE INDEX questions_filter ON questions(discipline, year);
        COMMIT`);
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  if (existsSync(dataPath)) {
    const stat = statSync(dataPath);
    // O sufixo é a versão do que a carga calcula: mudou a carga, recarrega.
    const signature = `${dataPath}:${stat.size}:${stat.mtimeMs}:${[...enabled].sort().join(",")}:v2`;
    if (
      db.prepare("SELECT value FROM metadata WHERE key=?").get("source")
        ?.value !== signature
    ) {
      const source = JSON.parse(readFileSync(dataPath, "utf8"));
      if (!Array.isArray(source))
        throw new Error("data/questions.json precisa conter um array.");
      const insert = db.prepare(
        "INSERT INTO questions (id, year, discipline, payload) VALUES (?, ?, ?, ?)",
      );
      const search = db.prepare(
        "INSERT INTO question_search (id,text) VALUES (?,?)",
      );
      db.exec("BEGIN");
      try {
        db.exec("DELETE FROM questions; DELETE FROM question_search;");
        for (const item of source) {
          if (item.rights?.restricted && !enabled.has(item.source)) continue;
          // Sem o texto-base não dá para responder: fica fora até ser recuperada.
          if (item.incomplete) continue;
          const question = {
            ...item,
            id: String(item.id),
            hasFigure: hasFigure(item),
          };
          insert.run(
            question.id,
            Number(question.year) || null,
            question.discipline || "",
            JSON.stringify(question),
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
        }
        db.prepare("INSERT OR REPLACE INTO metadata VALUES (?,?)").run(
          "source",
          signature,
        );
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    }
  }
  // Derivada do banco, sem reler o bank.json: numa troca de versão, questions
  // e a busca ficam como estão e voltar para a imagem anterior segue seguro.
  const filtersSignature = `${db.prepare("SELECT value FROM metadata WHERE key=?").get("source")?.value ?? ""}:f1`;
  if (
    db.prepare("SELECT value FROM metadata WHERE key=?").get("filters")
      ?.value !== filtersSignature
  ) {
    db.exec("BEGIN");
    try {
      db.exec(`DROP TABLE IF EXISTS question_filters;
        CREATE TABLE question_filters (id TEXT PRIMARY KEY, year INTEGER, discipline TEXT, ${Object.entries(
          FILTER_COLUMNS,
        )
          .map(([col, type]) => `${col} ${type}`)
          .join(", ")});
        INSERT INTO question_filters (id, year, discipline, ${Object.keys(FILTER_COLUMNS).join(", ")})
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
        DELETE FROM question_tags;
        INSERT OR IGNORE INTO question_tags (id, tag)
          SELECT questions.id, t.value FROM questions, json_each(questions.payload, '$.tags') AS t
          WHERE t.type = 'text';`);
      db.prepare("INSERT OR REPLACE INTO metadata VALUES (?,?)").run(
        "filters",
        filtersSignature,
      );
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  // Classe de direitos por fonte presente no banco. Uma fonte só é aberta se o
  // registro diz que é e nenhuma questão dela traz rights.restricted.
  const fontes = db
    .prepare(
      `SELECT ${FACETS.source} AS fonte, COUNT(*) AS total, MAX(f_restricted) AS marcada FROM question_filters GROUP BY 1 ORDER BY total DESC, 1`,
    )
    .all()
    .map(({ fonte: id, total, marcada }) => {
      const d = direitosDaFonte(id);
      const classe = d.classe === "aberta" && !marcada ? "aberta" : "restrita";
      if (classe !== d.classe)
        console.warn(
          `Fonte ${id}: registro diz aberta, mas o acervo marca rights.restricted. Tratada como restrita.`,
        );
      return {
        id,
        total,
        classe,
        licenca: classe === "aberta" ? d.licenca : null,
        licencaUrl: classe === "aberta" ? d.licencaUrl : null,
        aviso: d.aviso,
      };
    });
  const listColumns = db.prepare("PRAGMA table_info(lists)").all();
  if (!listColumns.some((c) => c.name === "owner"))
    db.exec("ALTER TABLE lists ADD COLUMN owner TEXT");
  db.exec("CREATE INDEX IF NOT EXISTS lists_owner ON lists(owner, updatedAt)");
  // owner === undefined means single-user mode: no scoping.
  const scope = (owner) =>
    owner === undefined ? ["", []] : [" AND owner IS ?", [owner]];
  // H9: contagem agregada por dia e evento; nada que identifique o visitante.
  const bump = db.prepare(
    "INSERT INTO metrics (day, event, n) VALUES (?, ?, 1) ON CONFLICT(day, event) DO UPDATE SET n = n + 1",
  );
  const payloadOf = db.prepare("SELECT payload FROM questions WHERE id = ?");
  const WITH_PAYLOAD =
    "question_filters AS questions JOIN (SELECT id AS pid, payload FROM questions) ON pid = questions.id";
  const statsCache = new Map();
  let statsRowsCache;
  const statsRows = () => {
    if (statsRowsCache) return statsRowsCache;
    const tags = new Map();
    for (const { id, tag } of db
      .prepare("SELECT id, tag FROM question_tags")
      .all()) {
      if (!tags.has(id)) tags.set(id, []);
      tags.get(id).push(tag);
    }
    statsRowsCache = db
      .prepare(
        `SELECT id, year, discipline, ${Object.keys(FILTER_COLUMNS).join(", ")} FROM question_filters`,
      )
      .all()
      .map((r) => ({ ...r, tags: tags.get(r.id) || [] }));
    return statsRowsCache;
  };
  const computeStats = (params = {}) => {
    // Contagem em memória sobre as colunas de filtro (poucos MB): 9 GROUP BY
    // no SQLite custavam ~30 s no 1º acesso de cada filtro em prod.
    const rows = statsRows();
    const abertas = new Set(FONTES_ABERTAS);
    const yearValue = params.year ? Number(params.year) : null;
    const tests = [];
    for (const [key, col] of Object.entries(FACETS)) {
      const value = params[key];
      if (!value) continue;
      const want = key === "year" ? yearValue : String(value);
      tests.push([key, (r) => r[col] === want]);
    }
    if (String(params.figura) === "1")
      tests.push(["figura", (r) => r.f_figura === 1]);
    if (params.classe === "aberta" || params.classe === "restrita") {
      const aberta = params.classe === "aberta";
      tests.push([
        "classe",
        (r) => (r.f_restricted === 0 && abertas.has(r.f_source)) === aberta,
      ]);
    }
    if (params.assunto) {
      const tag = String(params.assunto);
      tests.push(["assunto", (r) => r.tags.includes(tag)]);
    }
    // Mesma ordem do SQL: n desc, depois o valor (número antes de texto).
    const order = (x, y) =>
      y.n - x.n ||
      (typeof x.v === typeof y.v
        ? x.v < y.v
          ? -1
          : x.v > y.v
            ? 1
            : 0
        : typeof x.v === "number"
          ? -1
          : 1);
    const values = (facet, col) => {
      const counts = new Map();
      const add = (v) => {
        if (v === null || v === undefined || v === "") return;
        counts.set(v, (counts.get(v) || 0) + 1);
      };
      for (const r of rows) {
        if (!tests.every(([key, test]) => key === facet || test(r))) continue;
        if (col) add(r[col]);
        else for (const t of r.tags) if (t !== r.f_exam_nome) add(t);
      }
      return [...counts].map(([v, n]) => ({ v, n })).sort(order);
    };
    // Tag igual a uma área (ex.: "matematica") não é assunto.
    const areas = new Set(rows.map((r) => r.discipline));
    const withTotal = (rows) => rows.map((r) => ({ id: r.v, total: r.n }));
    return {
      total: rows.length,
      years: values("year", "year")
        .map((r) => r.v)
        .sort((x, y) => y - x),
      disciplines: values("discipline", "discipline")
        .map((r) => r.v)
        .sort(),
      levels: withTotal(values("level", FACETS.level)),
      sources: withTotal(values("source", FACETS.source)),
      bancas: withTotal(values("banca", FACETS.banca)),
      orgaos: withTotal(values("orgao", FACETS.orgao)),
      cargos: withTotal(values("cargo", FACETS.cargo)),
      // Assunto = hashtag por palavra-chave (scripts/tags.mjs), sem as tags
      // que só repetem área ou banca.
      assuntos: withTotal(
        // A tag com o nome da própria prova ("inss") não é assunto.
        values("assunto", null).filter(
          (r) => !ASSUNTO_EXCLUDE(r.v) && !areas.has(r.v),
        ),
      ).slice(0, 80),
    };
  };
  return {
    count(event) {
      bump.run(new Date().toISOString().slice(0, 10), event);
    },
    metrics(days = 30) {
      return db
        .prepare(
          "SELECT day, event, n FROM metrics WHERE day >= date('now', ?) ORDER BY day, event",
        )
        .all(`-${Math.max(1, Math.min(365, Number(days) || 30))} days`);
    },
    // Totais por evento na janela e desde o início; só contagem.
    metricsSummary(days = 30) {
      const total = (rows) =>
        Object.fromEntries(rows.map((r) => [r.event, r.n]));
      const janela = Math.max(1, Math.min(365, Number(days) || 30));
      return {
        dias: janela,
        janela: total(
          db
            .prepare(
              "SELECT event, SUM(n) AS n FROM metrics WHERE day >= date('now', ?) GROUP BY event ORDER BY event",
            )
            .all(`-${janela} days`),
        ),
        desdeOInicio: total(
          db
            .prepare(
              "SELECT event, SUM(n) AS n FROM metrics GROUP BY event ORDER BY event",
            )
            .all(),
        ),
        primeiroDia:
          db.prepare("SELECT MIN(day) AS d FROM metrics").get().d || null,
      };
    },
    // Fontes no ar com a classe de direitos e os totais por classe.
    sources() {
      const soma = (classe) =>
        fontes
          .filter((f) => f.classe === classe)
          .reduce((n, f) => n + f.total, 0);
      return {
        total: fontes.reduce((n, f) => n + f.total, 0),
        abertas: soma("aberta"),
        restritas: soma("restrita"),
        fontes,
      };
    },
    enabledRestricted: enabled,
    close: () => db.close(),
    health() {
      return db.prepare("SELECT COUNT(*) AS n FROM questions").get().n;
    },
    // Com filtros, cada menu (área, ano, prova, banca, órgão, cargo, assunto)
    // conta só o que sobra com os OUTROS filtros aplicados: o professor não cai
    // em combinação vazia sem saber.
    // O acervo só muda na carga (createStore): o resultado de cada combinação
    // de filtros fica guardado em memória. Antes eram ~9 varreduras com
    // json_extract por visita; em prod, com pouca memória, isso levava 60 s.
    stats(params = {}) {
      const key = JSON.stringify(
        Object.keys(FACETS)
          .concat("figura", "classe", "assunto")
          .map((k) => params[k] ?? ""),
      );
      const hit = statsCache.get(key);
      if (hit) return hit;
      const out = computeStats(params);
      if (statsCache.size >= 500)
        statsCache.delete(statsCache.keys().next().value);
      statsCache.set(key, out);
      return out;
    },
    questions({ q = "", page = 1, limit = 20, ...params } = {}) {
      const parsedPage = Math.max(1, Math.floor(Number(page)) || 1);
      const parsedLimit = Math.min(
        100,
        Math.max(1, Math.floor(Number(limit)) || 20),
      );
      const terms = normalize(q).match(/[\p{L}\p{N}]+/gu) || [];
      const [filters, args] = filterWhere(params);
      const where = [];
      if (terms.length) {
        where.push("id IN (SELECT id FROM question_search WHERE text MATCH ?)");
        args.unshift(
          terms
            .slice(0, 30)
            .map((t) => `"${t}"*`)
            .join(" AND "),
        );
      }
      const clause = `WHERE 1=1 ${where.map((w) => `AND ${w}`).join(" ")} ${filters}`;
      const total = db
        .prepare(
          `SELECT COUNT(*) AS n FROM question_filters AS questions ${clause}`,
        )
        .get(...args).n;
      // Busca por texto sem área escolhida: se pelo menos metade dos achados
      // do grupo de prova que vem primeiro é de uma área, ela passa à frente.
      // Só ordena: total, páginas e resultados são os mesmos.
      let lead;
      let others = [];
      if (terms.length && !params.discipline) {
        const groups = db
          .prepare(
            `SELECT ${GROUP} AS g, discipline, COUNT(*) AS n FROM question_filters AS questions ${clause} GROUP BY g, discipline ORDER BY g, n DESC`,
          )
          .all(...args);
        const first = groups.filter((r) => r.g === groups[0]?.g);
        const found = first.reduce((sum, r) => sum + r.n, 0);
        // Empate entre duas áreas não elege nenhuma.
        if (
          first.length > 1 &&
          first[0].n * 2 >= found &&
          first[0].n > first[1].n
        )
          lead = first[0].discipline;
        // As outras áreas do mesmo grupo de prova viram atalho na tela.
        if (lead) others = first.slice(1, 4).map((r) => r.discipline);
      }
      const items = db
        .prepare(
          `SELECT id FROM question_filters AS questions ${clause} ORDER BY ${GROUP}${lead ? ", (discipline != ?)" : ""}, year DESC, f_index, id LIMIT ? OFFSET ?`,
        )
        .all(
          ...args,
          ...(lead ? [lead] : []),
          parsedLimit,
          (parsedPage - 1) * parsedLimit,
        )
        .map((r) => JSON.parse(payloadOf.get(r.id).payload));
      return {
        items,
        total,
        page: parsedPage,
        pages: Math.ceil(total / parsedLimit),
        ...(lead ? { lead, others } : {}),
      };
    },
    // "Montar prova para mim": sugere n questões de um assunto e nível, mais
    // uma fila de reserva para trocas. Critério (sem dificuldade nem série, que
    // o acervo não tem): palavra do assunto + nível; só a área dominante quando
    // há; fora o que tem aviso de qualidade, anulada ou só imagem; uma por
    // texto-base; espalhadas uma por prova e ano, das mais novas para as mais
    // antigas, ENEM na frente. A mesma busca dá sempre a mesma sugestão.
    suggest({ q = "", level = "", n = 10, classe = "" } = {}) {
      const terms = normalize(q).match(/[\p{L}\p{N}]+/gu) || [];
      const size = Math.min(50, Math.max(1, Math.floor(Number(n)) || 10));
      if (!terms.length) return { items: [], spare: [], total: 0 };
      const [filters, args] = filterWhere({ level, classe });
      args.unshift(
        terms
          .slice(0, 30)
          .map((t) => `"${t}"*`)
          .join(" AND "),
      );
      const clause = `WHERE id IN (SELECT id FROM question_search WHERE text MATCH ?) ${filters}
        AND json_array_length(coalesce(json_extract(payload, '$.qualityWarnings'), '[]')) = 0
        AND coalesce(json_extract(payload, '$.answer.annulled'), 0) = 0
        AND coalesce(json_extract(payload, '$.imageOnly'), 0) = 0`;
      const groups = db
        .prepare(
          `SELECT ${GROUP} AS g, discipline, COUNT(*) AS n FROM ${WITH_PAYLOAD} ${clause} GROUP BY g, discipline ORDER BY g, n DESC`,
        )
        .all(...args);
      const first = groups.filter((r) => r.g === groups[0]?.g);
      const found = first.reduce((sum, r) => sum + r.n, 0);
      const lead =
        first.length &&
        first[0].n * 2 >= found &&
        (first.length === 1 || first[0].n > first[1].n)
          ? first[0].discipline
          : undefined;
      const rows = db
        .prepare(
          `SELECT payload FROM ${WITH_PAYLOAD} ${clause} ${lead ? "AND discipline = ?" : ""} ORDER BY ${GROUP}, year DESC, f_index, id LIMIT 3000`,
        )
        .all(...args, ...(lead ? [lead] : []))
        .map((r) => JSON.parse(r.payload));
      // Por que cada questão entrou: traz a palavra do assunto no enunciado
      // (direct) ou só casou com a hashtag, que é regra de palavra-chave; nesse
      // caso diz qual palavra da regra apareceu. É o que o dado sustenta.
      const subject = terms.join(" ");
      const rule = tagRules[terms.join("-")];
      const why = (item) => {
        const text = normalize(
          [
            item.context,
            item.alternativesIntroduction,
            ...(item.alternatives || []).map((a) => a.text),
          ].join(" "),
        );
        if (terms.every((t) => new RegExp(`(^|[^a-z0-9])${t}`).test(text)))
          return { word: subject, direct: true };
        // Mostra a palavra como está escrita na questão ("triângulo"), não o
        // radical sem acento da regra.
        const stem = rule ? text.match(rule)?.[0] : "";
        const original = stem
          ? [
              item.context,
              item.alternativesIntroduction,
              ...(item.alternatives || []).map((a) => a.text),
            ]
              .join(" ")
              .split(/[^\p{L}\p{N}]+/u)
              .find((w) => normalize(w).includes(stem.split(" ")[0]))
          : "";
        return { word: (original || stem || "").toLowerCase(), direct: false };
      };
      // Uma por texto-base. Dentro de cada grupo de prova, primeiro as que
      // trazem a palavra, depois as outras; em cada turma, uma de cada prova e
      // ano por rodada.
      const seen = new Set();
      const classes = new Map();
      const reasons = {};
      let total = 0;
      for (const item of rows) {
        const base = normalize(item.context).replace(/\s+/g, " ").trim();
        if (base.length > 80) {
          const key = `${item.source}|${item.year}|${base}`;
          if (seen.has(key)) continue;
          seen.add(key);
        }
        total++;
        const reason = why(item);
        reasons[item.id] = reason;
        const group = GROUP_OF[item.source] ?? 3;
        const klass = `${group}|${reason.direct ? 0 : 1}`;
        if (!classes.has(klass)) classes.set(klass, new Map());
        const buckets = classes.get(klass);
        const bucket = `${item.source}|${item.year}`;
        if (!buckets.has(bucket)) buckets.set(bucket, []);
        buckets.get(bucket).push(item);
      }
      const ordered = [];
      for (const klass of [...classes.keys()].sort()) {
        const buckets = [...classes.get(klass).values()];
        for (let round = 0; ; round++) {
          let any = false;
          for (const list of buckets)
            if (list[round]) {
              ordered.push(list[round]);
              any = true;
            }
          if (!any) break;
        }
      }
      const picked = ordered.slice(0, size + 30);
      return {
        items: picked.slice(0, size),
        spare: picked.slice(size).map((x) => x.id),
        why: Object.fromEntries(picked.map((x) => [x.id, reasons[x.id]])),
        subject,
        total,
        ...(lead ? { lead } : {}),
      };
    },
    question(id) {
      const row = db
        .prepare("SELECT payload FROM questions WHERE id=?")
        .get(String(id));
      return row ? JSON.parse(row.payload) : null;
    },
    lists(owner) {
      const [clause, args] = scope(owner);
      return db
        .prepare(
          `SELECT payload FROM lists WHERE 1=1${clause} ORDER BY updatedAt DESC`,
        )
        .all(...args)
        .map((r) => JSON.parse(r.payload));
    },
    countLists(owner) {
      const [clause, args] = scope(owner);
      return db
        .prepare(`SELECT COUNT(*) AS n FROM lists WHERE 1=1${clause}`)
        .get(...args).n;
    },
    list(id, owner) {
      const [clause, args] = scope(owner);
      const row = db
        .prepare(`SELECT payload FROM lists WHERE id=?${clause}`)
        .get(id, ...args);
      return row ? JSON.parse(row.payload) : null;
    },
    saveList(input, id, owner) {
      const previous = id ? this.list(id, owner) : null;
      if (id && !previous) return null;
      if (!input || typeof input !== "object" || Array.isArray(input))
        throw new Error("Lista inválida.");
      const merged = { ...previous, ...input };
      if (typeof merged.title !== "string" || !merged.title.trim())
        throw new Error("Informe um título para a lista.");
      if (!Array.isArray(merged.questionIds) || merged.questionIds.length > 500)
        throw new Error("A lista deve conter até 500 questões.");
      const questionIds = merged.questionIds.map(String);
      if (new Set(questionIds).size !== questionIds.length)
        throw new Error("A lista contém questões repetidas.");
      if (questionIds.some((qid) => !this.question(qid)))
        throw new Error("A lista contém uma questão inexistente.");
      const now = new Date().toISOString();
      const list = {
        id: previous?.id || randomUUID(),
        title: merged.title.trim().slice(0, 200),
        questionIds,
        createdAt: previous?.createdAt || now,
        updatedAt: now,
      };
      for (const field of ["teacher", "school", "className", "instructions"])
        list[field] = String(merged[field] ?? "").slice(
          0,
          field === "instructions" ? 5000 : 200,
        );
      db.prepare(
        "INSERT OR REPLACE INTO lists (id, payload, updatedAt, owner) VALUES (?, ?, ?, ?)",
      ).run(list.id, JSON.stringify(list), list.updatedAt, owner ?? null);
      return list;
    },
    deleteList(id, owner) {
      const [clause, args] = scope(owner);
      return (
        db.prepare(`DELETE FROM lists WHERE id=?${clause}`).run(id, ...args)
          .changes > 0
      );
    },
    purgeListsBefore(isoDate) {
      return db
        .prepare("DELETE FROM lists WHERE owner IS NOT NULL AND updatedAt < ?")
        .run(isoDate).changes;
    },
  };
}
