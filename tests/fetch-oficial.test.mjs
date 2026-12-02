import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRobots, isAllowed } from "../scripts/fetch-oficial.mjs";

test("robots: grupo * bloqueia caminho", () => {
  const g = parseRobots(
    "User-agent: *\nDisallow: /admin/\nAllow: /admin/provas/",
  );
  assert.equal(isAllowed(g, "/admin/x.pdf"), false);
  assert.equal(isAllowed(g, "/admin/provas/x.pdf"), true);
  assert.equal(isAllowed(g, "/provas/x.pdf"), true);
});

test("robots: grupo específico vence o *", () => {
  const g = parseRobots(
    "User-agent: *\nDisallow: /\n\nUser-agent: lista-livre-acervo\nAllow: /\nCrawl-delay: 10",
  );
  assert.equal(isAllowed(g, "/qualquer.pdf"), true);
  assert.equal(g.crawlDelay, 10);
});

test("robots: curinga e âncora", () => {
  const g = parseRobots("User-agent: *\nDisallow: /*.pdf$");
  assert.equal(isAllowed(g, "/a/b.pdf"), false);
  assert.equal(isAllowed(g, "/a/b.pdf?x=1"), true);
});

test("robots: vazio permite tudo", () => {
  assert.equal(isAllowed(parseRobots(""), "/x"), true);
});
