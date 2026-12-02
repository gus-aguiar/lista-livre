// Baixa PDFs OFICIAIS de provas e gabaritos de forma respeitosa:
// - respeita robots.txt (sem robots acessível, segue; 401/403 nele, não baixa);
// - no máximo 1 requisição a cada RATE_MS por host (padrão 5 s);
// - User-Agent identificado com link para o projeto;
// - cache local em data/cache/oficial/ (nunca baixa o mesmo arquivo duas vezes);
// - não segue para páginas de login nem tenta passar por captcha: só aceita
//   resposta 200 com Content-Type de PDF.
//
// Uso:
//   node scripts/fetch-oficial.mjs <url> [<url>...]
//   node scripts/fetch-oficial.mjs --list urls.txt
// Imprime "sha256  caminho  url" por arquivo.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const USER_AGENT =
  "lista-livre-acervo/0.1 (+https://github.com/gus-aguiar/lista-livre)";
export const AGENT_TOKEN = "lista-livre-acervo";
const RATE_MS = Number(process.env.RATE_MS ?? 5000);
const CACHE = path.join(root, "data", "cache", "oficial");

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Interpreta robots.txt e devolve as regras do grupo que vale para nós
// (o nosso token, ou "*" quando não há grupo específico).
export function parseRobots(text) {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!lastWasAgent) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (!current) continue;
      if (key === "allow" || key === "disallow")
        current.rules.push({ allow: key === "allow", path: value });
      if (key === "crawl-delay") current.crawlDelay = Number(value);
    }
  }
  const mine = groups.find((g) =>
    g.agents.some((a) => a !== "*" && AGENT_TOKEN.startsWith(a)),
  );
  return mine ?? groups.find((g) => g.agents.includes("*")) ?? { rules: [] };
}

const patternToRegex = (p) =>
  new RegExp(
    "^" +
      p
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*")
        .replace(/\\\$$/, "$"),
  );

// Regra mais longa vence; empate favorece Allow (RFC 9309).
export function isAllowed(group, pathname) {
  let best = null;
  for (const rule of group.rules) {
    if (rule.path === "") continue;
    if (!patternToRegex(rule.path).test(pathname)) continue;
    if (
      !best ||
      rule.path.length > best.path.length ||
      (rule.path.length === best.path.length && rule.allow)
    )
      best = rule;
  }
  return !best || best.allow;
}

const robotsCache = new Map();
const lastHit = new Map();

async function politeFetch(url) {
  const host = new URL(url).host;
  const group = robotsCache.get(host);
  const delay = Math.max(RATE_MS, (group?.crawlDelay ?? 0) * 1000);
  const wait = (lastHit.get(host) ?? 0) + delay - Date.now();
  if (wait > 0) await sleep(wait);
  lastHit.set(host, Date.now());
  return fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    redirect: "follow",
  });
}

async function robotsFor(url) {
  const { protocol, host } = new URL(url);
  if (robotsCache.has(host)) return robotsCache.get(host);
  let group = { rules: [] };
  const res = await politeFetch(`${protocol}//${host}/robots.txt`);
  if (res.status === 401 || res.status === 403)
    group = { rules: [{ allow: false, path: "/" }] };
  else if (res.ok) group = parseRobots(await res.text());
  robotsCache.set(host, group);
  return group;
}

const cachePath = (url) => {
  const u = new URL(url);
  return path.join(CACHE, u.host, sha256(url).slice(0, 16) + ".pdf");
};

export async function fetchOficial(url) {
  const file = cachePath(url);
  try {
    await stat(file);
    return { url, file, sha256: sha256(await readFile(file)), cached: true };
  } catch {}
  const group = await robotsFor(url);
  const u = new URL(url);
  if (!isAllowed(group, u.pathname + u.search))
    throw new Error(`robots.txt não permite: ${url}`);
  const res = await politeFetch(url);
  const type = res.headers.get("content-type") ?? "";
  if (res.status !== 200) throw new Error(`HTTP ${res.status}: ${url}`);
  const body = Buffer.from(await res.arrayBuffer());
  // Página de login, captcha ou erro em HTML: não insistimos.
  if (
    !/pdf|octet-stream/i.test(type) ||
    !body.subarray(0, 5).equals(Buffer.from("%PDF-"))
  )
    throw new Error(`Não é PDF (${type || "sem tipo"}), ignorado: ${url}`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file + ".tmp", body);
  await rename(file + ".tmp", file);
  return { url, file, sha256: sha256(body), cached: false };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const urls =
    args[0] === "--list"
      ? (await readFile(args[1], "utf8"))
          .split("\n")
          .map((s) => s.trim())
          .filter((s) => s && !s.startsWith("#"))
      : args;
  let failed = 0;
  for (const url of urls) {
    try {
      const r = await fetchOficial(url);
      console.log(`${r.sha256}  ${path.relative(root, r.file)}  ${url}`);
    } catch (e) {
      failed++;
      console.error(`ERRO ${e.message}`);
    }
  }
  process.exitCode = failed ? 1 : 0;
}
