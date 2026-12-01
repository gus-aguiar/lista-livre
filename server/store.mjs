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
    const signature = `${dataPath}:${stat.size}:${stat.mtimeMs}:${[...enabled].sort().join(",")}`;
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
          const question = { ...item, id: String(item.id) };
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
    // Com filtros, as contagens por prova e o menu de áreas acompanham a
    // seleção atual (o professor não cai em combinação vazia sem saber).
    stats({ level = "", discipline = "", year = "" } = {}) {
      const where = (skip) => {
        const w = [],
          a = [];
        if (level && skip !== "level") {
          w.push("json_extract(payload, '$.level') = ?");
          a.push(String(level));
        }
        if (discipline && skip !== "discipline") {
          w.push("discipline = ?");
          a.push(String(discipline));
        }
        if (year && skip !== "year") {
          w.push("year = ?");
          a.push(Number(year));
        }
        return [w.length ? `AND ${w.join(" AND ")}` : "", a];
      };
      const [wSrc, aSrc] = where();
      const [wDisc, aDisc] = where("discipline");
      const [wYear, aYear] = where("year");
      return {
        total: db.prepare("SELECT COUNT(*) AS n FROM questions").get().n,
        years: db
          .prepare(
            `SELECT DISTINCT year FROM questions WHERE year IS NOT NULL ${wYear} ORDER BY year DESC`,
          )
          .all(...aYear)
          .map((r) => r.year),
        disciplines: db
          .prepare(
            `SELECT DISTINCT discipline FROM questions WHERE discipline != '' ${wDisc} ORDER BY discipline`,
          )
          .all(...aDisc)
          .map((r) => r.discipline),
        levels: db
          .prepare(
            "SELECT json_extract(payload, '$.level') AS lv, COUNT(*) AS n FROM questions WHERE lv IS NOT NULL GROUP BY lv",
          )
          .all()
          .map((r) => ({ id: r.lv, total: r.n })),
        sources: db
          .prepare(
            `SELECT json_extract(payload, '$.source') AS src, COUNT(*) AS n FROM questions WHERE src IS NOT NULL ${wSrc} GROUP BY src ORDER BY n DESC, src`,
          )
          .all(...aSrc)
          .map((r) => ({ id: r.src, total: r.n })),
      };
    },
    questions({
      q = "",
      discipline = "",
      year = "",
      source = "",
      level = "",
      page = 1,
      limit = 20,
    } = {}) {
      const parsedPage = Math.max(1, Math.floor(Number(page)) || 1);
      const parsedLimit = Math.min(
        100,
        Math.max(1, Math.floor(Number(limit)) || 20),
      );
      const terms = normalize(q).match(/[\p{L}\p{N}]+/gu) || [];
      const where = [],
        args = [];
      if (terms.length) {
        where.push("id IN (SELECT id FROM question_search WHERE text MATCH ?)");
        args.push(
          terms
            .slice(0, 30)
            .map((t) => `"${t}"*`)
            .join(" AND "),
        );
      }
      if (discipline) {
        where.push("discipline = ?");
        args.push(String(discipline));
      }
      if (level) {
        where.push("json_extract(payload, '$.level') = ?");
        args.push(String(level));
      }
      if (source) {
        where.push("json_extract(payload, '$.source') = ?");
        args.push(String(source));
      }
      if (year) {
        where.push("year = ?");
        args.push(Number(year));
      }
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const total = db
        .prepare(`SELECT COUNT(*) AS n FROM questions ${clause}`)
        .get(...args).n;
      const items = db
        .prepare(
          `SELECT payload FROM questions ${clause} ORDER BY CASE json_extract(payload, '$.source') WHEN 'enem-dev' THEN 0 WHEN 'fuvest' THEN 1 WHEN 'unicamp' THEN 1 WHEN 'inep-encceja' THEN 2 ELSE 3 END, year DESC, CAST(json_extract(payload, '$.index') AS INTEGER), id LIMIT ? OFFSET ?`,
        )
        .all(...args, parsedLimit, (parsedPage - 1) * parsedLimit)
        .map((r) => JSON.parse(r.payload));
      return {
        items,
        total,
        page: parsedPage,
        pages: Math.ceil(total / parsedLimit),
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
