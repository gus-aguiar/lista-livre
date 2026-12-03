import test from "node:test";
import assert from "node:assert/strict";
import { joinHyphenated } from "../scripts/import-encceja.mjs";

test("repete-hifen: quebra silábica atravessa linha em branco (virada de coluna)", () => {
  assert.equal(
    joinHyphenated("boa principal-\n\nmente porque", "repete-hifen"),
    "boa principalmente\nporque",
  );
  assert.equal(
    joinHyphenated("deu-\n-se em 1850.", "repete-hifen"),
    "deu-se\nem 1850.",
  );
});

test("repete-hifen-url mantém o hífen de endereço; repete-hifen junta", () => {
  const t = "https://site.com/when-ai-plays-\nfavourites-how.";
  assert.equal(
    joinHyphenated(t, "repete-hifen-url"),
    "https://site.com/when-ai-plays-favourites-how.",
  );
  assert.equal(
    joinHyphenated("https://site.com/eco-\nnomia/2020", "repete-hifen"),
    "https://site.com/economia/2020",
  );
});

test("repete-hifen: hifenReal mantém o hífen que o caderno não repetiu", () => {
  // Texto em inglês da Transpetro 2023: "near real-" / "time data" (o hífen é
  // da palavra, mas a linha seguinte não o repete).
  const t = "near real-\ntime data, more real-\n\ntime and a quick re-\nport";
  assert.equal(
    joinHyphenated(t, "repete-hifen", ["real-time"]),
    "near real-time\ndata, more real-time\nand a quick report",
  );
  // Modo -raw: linha justificada sem espaços; "timer" não é "time".
  assert.equal(
    joinHyphenated("willmeannearreal-\ntime data", "repete-hifen", [
      "real-time",
    ]),
    "willmeannearreal-time\ndata",
  );
  assert.equal(
    joinHyphenated("real-\ntimer", "repete-hifen", ["real-time"]),
    "realtimer",
  );
  // Sem a lista, continua quebra silábica.
  assert.equal(joinHyphenated("real-\ntime", "repete-hifen"), "realtime");
});
