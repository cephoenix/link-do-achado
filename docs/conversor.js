// Transforma o link de um produto do Mercado Livre em um link com a
// identificação de afiliado. Não acessa a internet: só lê e remonta o endereço.
(function (raiz) {
  var MSG = {
    vazio: "Cole o link de um produto do Mercado Livre.",
    invalido: "Não encontrei um link nesse texto. Copie o endereço da página do produto e cole aqui.",
    outroSite: "Este link não é do Mercado Livre Brasil. Só funciona com produtos de mercadolivre.com.br.",
    curto: "Este é um link curto, e daqui não dá para ver qual é o produto. Abra o link no navegador, entre na página do produto, copie o endereço completo e cole aqui.",
    anuncio: "Este é um link de anúncio. Abra o produto, copie o endereço da página e cole aqui.",
    semProduto: "Este link é do Mercado Livre, mas não é de um produto. Abra a página do produto, copie o endereço e cole aqui."
  };

  function erro(codigo) { return { ok: false, codigo: codigo, mensagem: MSG[codigo] }; }

  function acharUrl(texto) {
    var m = texto.match(/https?:\/\/[^\s<>"']+/i);
    if (m) return m[0].replace(/[).,;!]+$/, "");
    m = texto.match(/(?:[a-z0-9-]+\.)+(?:com\.br|com|la)\/[^\s<>"']+/i);
    return m ? "https://" + m[0].replace(/[).,;!]+$/, "") : null;
  }

  function converter(texto, config) {
    texto = String(texto || "").trim();
    if (!texto) return erro("vazio");
    var achado = acharUrl(texto), u;
    if (!achado) return erro("invalido");
    try { u = new URL(achado); } catch (e) { return erro("invalido"); }

    var host = u.hostname.toLowerCase(), caminho = u.pathname;
    if (host === "meli.la" || (/^(www\.)?mercadolivre\.com(\.br)?$/.test(host) && /^\/sec\//.test(caminho))) return erro("curto");
    // Comparação exata do domínio: "mercadolivre.com.br.golpe.com" não passa.
    if (!/^([a-z0-9-]+\.)?mercadolivre\.com\.br$/.test(host)) return erro("outroSite");
    if (/^click\d*\./.test(host)) return erro("anuncio");

    var extras = new URLSearchParams(u.hash.slice(1));
    function ler(nome) { return u.searchParams.get(nome) || extras.get(nome) || ""; }

    var destino, params = [], m;
    if ((m = caminho.match(/^(?:\/[^\/]+)?\/(?:p\/MLB\d+|up\/MLBU\d+)(?=\/|$)/i))) {
      destino = "https://www.mercadolivre.com.br" + m[0];
      // Mantém o vendedor que a pessoa escolheu.
      var item = (ler("pdp_filters").match(/item_id:(MLB\d+)/i) || ler("wid").match(/^(MLB\d+)$/i) || [])[1];
      if (item) params.push("pdp_filters=" + encodeURIComponent("item_id:" + item.toUpperCase()));
    } else if ((m = caminho.match(/^\/MLB-?\d+(?:-[^\/]*)?(?=\/|$)/i))) {
      destino = "https://produto.mercadolivre.com.br" + m[0];
      var variacao = ler("variation") || ler("searchVariation");
      if (/^\d+$/.test(variacao)) params.push("variation=" + variacao);
    } else {
      return erro("semProduto");
    }

    params.push("matt_word=" + encodeURIComponent(config.mattWord));
    params.push("matt_tool=" + encodeURIComponent(config.mattTool));
    return { ok: true, link: destino + "?" + params.join("&") };
  }

  if (typeof module !== "undefined") module.exports = converter;
  else raiz.converter = converter;
})(this);
