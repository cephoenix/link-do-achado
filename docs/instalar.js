// Aviso "Instale o Link do Achado", no mesmo modelo do FisiCarlão.
(function () {
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) return;
  var CHAVE = "achado-instalar-nao", SEMANA = 7 * 864e5;
  try { if (Date.now() - Number(localStorage.getItem(CHAVE) || 0) < SEMANA) return; } catch (e) {}

  var $ = function (id) { return document.getElementById(id); };
  var msg = $("instalar-msg"), sim = $("instalar-sim"), nao = $("instalar-nao"), pedido = null, instalado = false;
  function mostrar(visivel) { $("instalar").hidden = !visivel; document.body.classList.toggle("com-aviso", visivel); }

  nao.addEventListener("click", function () {
    mostrar(false);
    if (!instalado) try { localStorage.setItem(CHAVE, Date.now()); } catch (e) {}
  });

  var ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    msg.innerHTML = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua)
      ? "Toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>."
      : "Abra este site no <b>Safari</b> para instalar na tela de início.";
    setTimeout(function () { mostrar(true); }, 1500);
    return;
  }

  // Android e computador: o navegador só avisa quando dá para instalar e ainda não está instalado.
  addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    pedido = e;
    msg.textContent = "Gere seus links direto da tela inicial.";
    sim.hidden = false;
    mostrar(true);
  });
  sim.addEventListener("click", function () {
    if (!pedido) return;
    var p = pedido;
    pedido = null;
    mostrar(false);
    p.prompt();
  });
  addEventListener("appinstalled", function () {
    instalado = true;
    $("instalar-titulo").textContent = "Instalação concluída";
    msg.textContent = /Android/.test(ua)
      ? "Se o ícone não estiver na tela inicial, abra a lista de aplicativos e procure por “Link do Achado”. Segure o ícone e arraste para a tela inicial."
      : "Procure por “Link do Achado” nos seus aplicativos.";
    sim.hidden = true;
    nao.textContent = "Entendi";
    mostrar(true);
  });
})();
