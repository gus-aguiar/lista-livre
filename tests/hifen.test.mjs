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
