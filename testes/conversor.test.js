const test = require("node:test"), assert = require("node:assert");
const converter = require("../docs/conversor.js"), config = require("../docs/config.js");
const ID = "matt_word=" + config.mattWord + "&matt_tool=" + config.mattTool;
const link = t => converter(t, config).link, cod = t => converter(t, config).codigo;

test("produtos", () => {
  assert.equal(link("https://www.mercadolivre.com.br/kit-potes/p/MLB123?matt_word=outro&matt_tool=9#x=1"), "https://www.mercadolivre.com.br/kit-potes/p/MLB123?" + ID);
  assert.equal(link("https://www.mercadolivre.com.br/kit/p/MLB123#polycard=1&wid=MLB999&sid=search"), "https://www.mercadolivre.com.br/kit/p/MLB123?pdp_filters=item_id%3AMLB999&" + ID);
  assert.equal(link("https://www.mercadolivre.com.br/p/MLB123/s"), "https://www.mercadolivre.com.br/p/MLB123?" + ID);
  assert.equal(link("https://www.mercadolivre.com.br/calca/up/MLBU4131127426?pdp_filters=item_id:MLB4793437625"), "https://www.mercadolivre.com.br/calca/up/MLBU4131127426?pdp_filters=item_id%3AMLB4793437625&" + ID);
  assert.equal(link("https://produto.mercadolivre.com.br/MLB-4104122283-kit-regata-_JM?variation=55#a"), "https://produto.mercadolivre.com.br/MLB-4104122283-kit-regata-_JM?variation=55&" + ID);
});
test("texto em volta e link sem https", () => {
  assert.equal(link("Olha isso: https://www.mercadolivre.com.br/x/p/MLB1."), "https://www.mercadolivre.com.br/x/p/MLB1?" + ID);
  assert.equal(link("www.mercadolivre.com.br/x/p/MLB1"), "https://www.mercadolivre.com.br/x/p/MLB1?" + ID);
});
test("recusas", () => {
  assert.equal(cod(""), "vazio");
  assert.equal(cod("oi tudo bem"), "invalido");
  assert.equal(cod("https://www.amazon.com.br/dp/B0"), "outroSite");
  assert.equal(cod("https://www.mercadolivre.com.br.golpe.com/x/p/MLB1"), "outroSite");
  assert.equal(cod("https://mercadolivre.com.br@golpe.com/x/p/MLB1"), "outroSite");
  assert.equal(cod("https://falsomercadolivre.com.br/x/p/MLB1"), "outroSite");
  assert.equal(cod("https://meli.la/2SH4XM3"), "curto");
  assert.equal(cod("https://mercadolivre.com/sec/abc"), "curto");
  assert.equal(cod("https://click1.mercadolivre.com.br/mclics/clicks/external/MLB/count?a=1"), "anuncio");
  assert.equal(cod("https://www.mercadolivre.com.br/ofertas"), "semProduto");
  assert.equal(cod("https://www.mercadolivre.com.br/social/cc1?matt_word=x"), "semProduto");
});
