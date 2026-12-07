import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync, readFileSync, statSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";

export const normalize = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
// enabledRestricted: fontes restritas (rights.restricted) que podem ser
// indexadas. As demais restritas nem entram no banco: não aparecem em busca,
// estatística, questão por id nem lista.
// Filtros da busca: cada um é uma expressão SQL sobre a linha de questions.
export const FACETS = {
  level: "json_extract(payload, '$.level')",
  discipline: "discipline",
  year: "year",
  source: "json_extract(payload, '$.source')",
  banca: "json_extract(payload, '$.exam.banca')",
  orgao: "json_extract(payload, '$.exam.orgao')",
  cargo: "json_extract(payload, '$.exam.cargo')",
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
  "CASE json_extract(payload, '$.source') WHEN 'enem-dev' THEN 0 WHEN 'fuvest' THEN 1 WHEN 'unicamp' THEN 1 WHEN 'inep-encceja' THEN 2 ELSE 3 END";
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
    w.push("json_extract(payload, '$.hasFigure') = 1");
  if (params.assunto && skip !== "assunto") {
    w.push(
      "EXISTS (SELECT 1 FROM json_each(questions.payload, '$.tags') WHERE value = ?)",
    );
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
    CREATE TABLE IF NOT EXISTS lists (id TEXT PRIMARY KEY, payload TEXT NOT NULL, updatedAt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS metrics (day TEXT NOT NULL, event TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, event));`);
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
      const insert = db.prepare("INSERT INTO questions VALUES (?, ?, ?, ?)");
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
    enabledRestricted: enabled,
    close: () => db.close(),
    health() {
      return db.prepare("SELECT COUNT(*) AS n FROM questions").get().n;
    },
    // Com filtros, cada menu (área, ano, prova, banca, órgão, cargo, assunto)
    // conta só o que sobra com os OUTROS filtros aplicados: o professor não cai
    // em combinação vazia sem saber.
    stats(params = {}) {
      const values = (facet, select, extra = "", cond = "") => {
        const [clause, args] = filterWhere(params, facet);
        return db
          .prepare(
            `SELECT ${select} AS v, COUNT(*) AS n FROM questions ${extra} WHERE 1=1 ${clause} ${cond} AND v IS NOT NULL AND v != '' GROUP BY v ORDER BY n DESC, v`,
          )
          .all(...args);
      };
      // Tag igual a uma área (ex.: "matematica") não é assunto.
      const areas = new Set(
        db
          .prepare("SELECT DISTINCT discipline FROM questions")
          .all()
          .map((r) => r.discipline),
      );
      const withTotal = (rows) => rows.map((r) => ({ id: r.v, total: r.n }));
      return {
        total: db.prepare("SELECT COUNT(*) AS n FROM questions").get().n,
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
          values(
            "assunto",
            "t.value",
            ", json_each(questions.payload, '$.tags') AS t",
            // A tag com o nome da própria prova ("inss") não é assunto.
            "AND t.value != lower(coalesce(json_extract(questions.payload, '$.exam.nome'), ''))",
          ).filter((r) => !ASSUNTO_EXCLUDE(r.v) && !areas.has(r.v)),
        ).slice(0, 80),
      };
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
        .prepare(`SELECT COUNT(*) AS n FROM questions ${clause}`)
        .get(...args).n;
      // Busca por texto sem área escolhida: se pelo menos metade dos achados
      // do grupo de prova que vem primeiro é de uma área, ela passa à frente.
      // Só ordena: total, páginas e resultados são os mesmos.
      let lead;
      let others = [];
      if (terms.length && !params.discipline) {
        const groups = db
          .prepare(
            `SELECT ${GROUP} AS g, discipline, COUNT(*) AS n FROM questions ${clause} GROUP BY g, discipline ORDER BY g, n DESC`,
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
          `SELECT payload FROM questions ${clause} ORDER BY ${GROUP}${lead ? ", (discipline != ?)" : ""}, year DESC, CAST(json_extract(payload, '$.index') AS INTEGER), id LIMIT ? OFFSET ?`,
        )
        .all(
          ...args,
          ...(lead ? [lead] : []),
          parsedLimit,
          (parsedPage - 1) * parsedLimit,
        )
        .map((r) => JSON.parse(r.payload));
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
    suggest({ q = "", level = "", n = 10 } = {}) {
      const terms = normalize(q).match(/[\p{L}\p{N}]+/gu) || [];
      const size = Math.min(50, Math.max(1, Math.floor(Number(n)) || 10));
      if (!terms.length) return { items: [], spare: [], total: 0 };
      const [filters, args] = filterWhere({ level });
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
          `SELECT ${GROUP} AS g, discipline, COUNT(*) AS n FROM questions ${clause} GROUP BY g, discipline ORDER BY g, n DESC`,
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
          `SELECT payload FROM questions ${clause} ${lead ? "AND discipline = ?" : ""} ORDER BY ${GROUP}, year DESC, CAST(json_extract(payload, '$.index') AS INTEGER), id LIMIT 3000`,
        )
        .all(...args, ...(lead ? [lead] : []))
        .map((r) => JSON.parse(r.payload));
      // Uma por texto-base, depois uma de cada prova e ano por rodada.
      const seen = new Set();
      const buckets = new Map();
      for (const item of rows) {
        const base = normalize(item.context).replace(/\s+/g, " ").trim();
        if (base.length > 80) {
          const key = `${item.source}|${item.year}|${base}`;
          if (seen.has(key)) continue;
          seen.add(key);
        }
        const bucket = `${item.source}|${item.year}`;
        if (!buckets.has(bucket)) buckets.set(bucket, []);
        buckets.get(bucket).push(item);
      }
      const ordered = [];
      for (let round = 0; ordered.length < size + 30; round++) {
        let any = false;
        for (const list of buckets.values())
          if (list[round]) {
            ordered.push(list[round]);
            any = true;
          }
        if (!any) break;
      }
      return {
        items: ordered.slice(0, size),
        spare: ordered.slice(size, size + 30).map((x) => x.id),
        total: [...buckets.values()].reduce((sum, l) => sum + l.length, 0),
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
