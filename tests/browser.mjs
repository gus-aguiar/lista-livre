// Independent smoke test: real snapshot, temporary database, isolated browser.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createApp } from "../server/app.mjs";
// Acervo completo (npm run bank) quando existir; senão, só o snapshot do ENEM.
const bank = !process.env.BROWSER_DATA && existsSync(resolve("data/bank.json"));
// Sem acervo local (CI), usa a amostra versionada: 112 questões do ENEM
// sem figura (INEP, CC BY-ND 3.0, texto sem alterações).
const dataPath =
  process.env.BROWSER_DATA ||
  ["data/bank.json", "data/questions.json", "tests/fixtures/questions.json"]
    .map((p) => resolve(p))
    .find(existsSync);
const dir = mkdtempSync(join(tmpdir(), "lista-livre-browser-"));
const app = createApp({
  dbPath: join(dir, "test.sqlite"),
  dataPath,
  enabledRestricted: ["fuvest", "unicamp", "oab-fgv", "poscomp-sbc"],
});
const server = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const url = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    (existsSync("/usr/bin/google-chrome")
      ? "/usr/bin/google-chrome"
      : undefined),
  headless: true,
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    colorScheme: "dark",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url);
  await page.locator(".question-card").first().waitFor();
  assert.equal(await page.locator(".question-card").count(), 12);
  assert.equal(
    await page.locator("html").getAttribute("data-theme"),
    "dark",
    "Segue tema do sistema na primeira visita",
  );
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByRole("button", { name: "Ativar tema escuro" }).waitFor();
  await page.getByRole("button", { name: "Ativar tema escuro" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Ativar tema claro" }).waitFor();
  assert.equal(
    await page.locator("html").getAttribute("data-theme"),
    "dark",
    "Preferência explícita persiste sobre tema do sistema",
  );
  await page.getByRole("button", { name: "Ativar tema claro" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Ativar tema escuro" }).waitFor();
  await page.getByRole("button", { name: "Ativar tema escuro" }).click();
  await page.getByLabel("Buscar questões").fill("#energia");
  await page.waitForResponse(
    (r) => r.url().includes("/api/questions?") && r.url().includes("energia"),
  );
  await page.locator(".question-card").first().waitFor();
  // Busca vai para a URL: o link abre a mesma busca e "voltar" a desfaz.
  await page.waitForURL(/[?&]q=%23energia/);
  const shared = await browser.newPage();
  await shared.goto(page.url());
  await shared.locator(".question-card").first().waitFor();
  assert.equal(
    await shared.getByLabel("Buscar questões").inputValue(),
    "#energia",
  );
  // Ir direto para uma página.
  await shared.getByLabel(/Ir para a página/).fill("2");
  await shared.getByLabel(/Ir para a página/).press("Enter");
  await shared.waitForURL(/[?&]page=2/);
  await shared.goBack();
  await shared.waitForURL((u) => !u.search.includes("page="));
  await shared.waitForFunction(
    () => document.querySelector(".page-jump input").value === "1",
  );
  await shared.close();
  // A busca cruza áreas: a área dominante vem primeiro (lead), mas as outras
  // continuam no resultado.
  const energia = await (await fetch(url + "/api/questions?q=energia")).json();
  const onlyLead = await (
    await fetch(
      url + "/api/questions?q=energia&discipline=" + (energia.lead || "x"),
    )
  ).json();
  assert.ok(energia.total > onlyLead.total, "Pesquisa deve cruzar áreas");
  await page
    .locator(".question-card")
    .first()
    .dragTo(page.locator(".dropzone"));
  assert.equal(await page.locator(".selected-question").count(), 1);
  await page
    .locator(".question-card")
    .nth(1)
    .getByRole("button", { name: /Adicionar questão/ })
    .click();
  assert.equal(await page.locator(".selected-question").count(), 2);
  const before = await page.locator(".selected-title").allTextContents();
  await page.getByLabel("Mover item 2 para cima").click();
  assert.deepEqual(
    await page.locator(".selected-title").allTextContents(),
    before.toReversed(),
  );
  const transfer = await page.evaluateHandle(() => new DataTransfer());
  await page
    .locator(".selected-question")
    .first()
    .dispatchEvent("dragstart", { dataTransfer: transfer });
  await page
    .locator(".selected-question")
    .first()
    .dispatchEvent("drop", { dataTransfer: transfer });
  assert.deepEqual(
    await page.locator(".selected-title").allTextContents(),
    before.toReversed(),
  );
  // Adicionar a página inteira (só com busca ou filtro) e desfazer.
  const beforePage = await page.locator(".selected-question").count();
  await page.locator(".add-page").click();
  assert.ok((await page.locator(".selected-question").count()) > beforePage);
  assert.equal(await page.locator(".add-page").isDisabled(), true);
  await page.getByRole("button", { name: "Desfazer" }).click();
  assert.equal(await page.locator(".selected-question").count(), beforePage);
  // Enviar para um colega: o link abre a mesma lista em outro navegador.
  await page.getByRole("button", { name: "Enviar para um colega" }).click();
  const link = await page.locator(".share-link").inputValue();
  await page.getByRole("button", { name: "Copiar link" }).click();
  await page.getByText("Link copiado.").waitFor();
  const colleague = await (await browser.newContext()).newPage();
  await colleague.goto(link);
  await colleague.locator(".selected-question").nth(1).waitFor();
  assert.deepEqual(
    await colleague.locator(".selected-title").allTextContents(),
    await page.locator(".selected-title").allTextContents(),
  );
  assert.ok(!colleague.url().includes("lista="), "Link sai do endereço");
  await colleague.context().close();
  await page.getByRole("button", { name: "Cabeçalho e instruções" }).click();
  await page.getByLabel("Professor(a)", { exact: true }).fill("Professora Ana");
  await page.getByLabel("Escola", { exact: true }).fill("Escola de teste");
  await page.getByLabel("Turma", { exact: true }).fill("3º ano");
  await page.getByRole("button", { name: "Concluir", exact: true }).click();
  await page.getByRole("button", { name: "Salvar lista", exact: true }).click();
  await page.getByRole("status").waitFor();
  await page.reload();
  await page.locator(".selected-question").nth(1).waitFor();
  assert.equal(await page.locator(".selected-question").count(), 2);
  await page.getByRole("button", { name: "Minhas listas" }).click();
  await page.locator(".saved-row").first().waitFor();
  assert.equal(await page.locator(".saved-row").count(), 1);
  await page.getByRole("button", { name: "Abrir", exact: true }).click();
  await page.getByRole("button", { name: "Visualizar e imprimir" }).click();
  await page.locator(".print-question").nth(1).waitFor();
  assert.match(
    await page.locator(".print-sheet").innerText(),
    /Professora Ana/,
  );
  assert.equal(await page.locator(".answer-key").count(), 0);
  await page.getByLabel("Incluir gabarito no final").check();
  assert.equal(await page.locator(".answer-key").count(), 1);
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(".topbar").isVisible(), false);
  assert.equal(
    await page
      .locator(".print-sheet")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(255, 255, 255)",
    "Folha permanece branca no modo escuro",
  );
  await page.pdf({ path: join(dir, "list.pdf"), format: "A4" });
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Voltar ao editor" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
    "Sem overflow mobile",
  );
  // Celular: busca na primeira tela, lista numa folha aberta pela barra fixa.
  const searchBox = await page.getByLabel("Buscar questões").boundingBox();
  assert.ok(searchBox.y + searchBox.height < 844, "Busca na primeira tela");
  await page.locator(".builder").waitFor({ state: "hidden" });
  await page.locator(".list-bar").click();
  await page.getByRole("button", { name: "Visualizar e imprimir" }).waitFor();
  // Remover tem "Desfazer"; botões do item com 44px.
  const inList = await page.locator(".selected-question").count();
  const removeBox = await page.getByLabel("Remover item 1").boundingBox();
  assert.ok(removeBox.width >= 44 && removeBox.height >= 44, "Alvo de 44px");
  await page.getByLabel("Remover item 1").click();
  assert.equal(await page.locator(".selected-question").count(), inList - 1);
  await page.getByRole("button", { name: "Desfazer" }).click();
  assert.equal(await page.locator(".selected-question").count(), inList);
  await page.getByRole("button", { name: "Fechar lista" }).click();
  await page.locator(".builder").waitFor({ state: "hidden" });
  // "Voltar" do aparelho fecha a questão em vez de sair do site.
  await page.locator(".question-excerpt").first().click();
  await page.getByRole("dialog", { name: "Detalhes da questão" }).waitFor();
  await page.goBack();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(await page.getByLabel("Buscar questões").count(), 1);
  // Celular: filtros numa folha, com a contagem ao lado do botão.
  await page.locator("#filter-level").waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Filtros" }).click();
  await page.locator("#filter-level").waitFor();
  assert.match(
    await page.locator(".filters-foot .primary").innerText(),
    /^Ver /,
  );
  // Área, órgão e cargo: seletor com busca, sem depender de acento.
  await page.getByLabel("Filtrar por área").click();
  await page.getByLabel("Buscar em todas as áreas").fill("matematica");
  await page.getByRole("option", { name: "Matemática" }).click();
  await page.getByRole("dialog", { name: "Filtrar por área" }).waitFor({
    state: "hidden",
  });
  assert.equal(
    await page.getByLabel("Filtrar por área").innerText(),
    "Matemática",
  );
  await page.locator(".area.matematica").first().waitFor();
  await page.getByRole("button", { name: "Limpar", exact: true }).click();
  await page.getByRole("button", { name: "Fechar filtros" }).click();
  await page.locator("#filter-level").waitFor({ state: "hidden" });
  // Falha de rede: aviso em português, sem resultados antigos, com nova tentativa.
  await page.route("**/api/questions?**", (r) => r.abort());
  await page.getByLabel("Buscar questões").fill("energia");
  await page.locator(".bank > .error", { hasText: "Sem conexão." }).waitFor();
  assert.equal(await page.locator(".question-card").count(), 0);
  await page.unroute("**/api/questions?**");
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await page.locator(".question-card").first().waitFor();
  await page.getByLabel("Buscar questões").fill("zxqnenhumaquestao999");
  await page.getByText("Nenhuma questão por aqui").waitFor();
  if (bank) {
    // Fontes: filtro por prova, selo de restrita e rodapé honesto na folha.
    await page.getByLabel("Buscar questões").fill("");
    await page.setViewportSize({ width: 1440, height: 1000 });
    const sources = await page
      .locator("#filter-source option")
      .allTextContents();
    assert.ok(
      sources.some((t) => t.startsWith("Fuvest")),
      "Filtro com Fuvest",
    );
    // Nível: ensino fundamental mostra só ENCCEJA EF e o menu de provas acompanha.
    await page.locator("#filter-level").selectOption("fundamental");
    await page
      .locator(".exam-meta", { hasText: "ENCCEJA 2022 EF" })
      .first()
      .waitFor();
    const levelSources = await page
      .locator("#filter-source option")
      .allTextContents();
    assert.deepEqual(
      levelSources
        .filter((t) => !t.startsWith("Todas"))
        .map((t) => t.split(" (")[0]),
      ["ENCCEJA"],
    );
    await page.locator("#filter-level").selectOption("");
    await page.locator("#filter-source").selectOption("fuvest");
    const card = page.locator(".question-card").first();
    await card.locator(".badge.restrita").waitFor();
    await card.getByRole("button", { name: /Adicionar questão/ }).click();
    await page.getByRole("button", { name: /Visualizar e imprimir/ }).click();
    // H10: .docx gerado no navegador, com o texto das questões.
    const [docx] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Baixar .docx" }).click(),
    ]);
    const docxPath = join(dir, "lista.docx");
    await docx.saveAs(docxPath);
    const { readFileSync } = await import("node:fs");
    const bytes = readFileSync(docxPath);
    assert.equal(bytes.subarray(0, 2).toString(), "PK", "docx é um zip");
    assert.ok(bytes.includes(Buffer.from("word/document.xml")));
    const footer = await page.locator(".print-sheet footer").textContent();
    assert.match(footer, /sem licença aberta/);
    assert.match(footer, /\/direitos/);
    assert.equal(
      await page.locator(".print-sheet .warning").count(),
      0,
      "Aviso de conferência não sai na folha do aluno",
    );
    await page.getByRole("button", { name: "Voltar ao editor" }).click();
  }
  // H3: exportar a lista em arquivo e importar de volta.
  await page.setViewportSize({ width: 1440, height: 1000 });
  const beforeImport = await page.locator(".selected-question").count();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Guardar em arquivo" }).click(),
  ]);
  const file = join(dir, "lista.json");
  await download.saveAs(file);
  await page.locator('.file-actions input[type="file"]').setInputFiles(file);
  await page.getByText(/Lista importada/).waitFor();
  assert.equal(await page.locator(".selected-question").count(), beforeImport);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: temas claro/escuro/sistema, preferência persistida, busca multidisciplinar, drag/drop, reordenação, cabeçalho, salvar/reabrir, persistência, impressão/PDF, mobile (busca no topo, folha da lista, folha de filtros, erro de rede, desfazer remoção, voltar fecha a questão, seletor com busca), busca na URL, ir para a página, adicionar a página inteira e enviar para um colega, estado vazio, fontes (filtro, nível, selo, rodapé), exportar/importar lista e .docx.",
  );
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
  app.locals.store.close();
  rmSync(dir, { recursive: true, force: true });
}
