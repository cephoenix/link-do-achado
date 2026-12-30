(function () {
  var $ = function (id) { return document.getElementById(id); };
  var entrada = $("entrada"), atual = "";

  function gerar() {
    var r = converter(entrada.value, CONFIG);
    $("erro").textContent = r.ok ? "" : r.mensagem;
    entrada.setAttribute("aria-invalid", String(!r.ok));
    $("resultado").hidden = !r.ok;
    if (!r.ok) { entrada.focus(); return; }
    atual = r.link;
    $("link").textContent = atual;
    $("abrir").href = atual;
    $("copiar").textContent = "Copiar link";
    $("titulo-resultado").focus();
    $("resultado").scrollIntoView({ block: "nearest" });
  }

  $("form").addEventListener("submit", function (e) { e.preventDefault(); gerar(); });
  entrada.addEventListener("input", function () { $("resultado").hidden = true; $("erro").textContent = ""; });

  if (navigator.clipboard && navigator.clipboard.readText) {
    $("colar").addEventListener("click", function () {
      navigator.clipboard.readText().then(function (t) { entrada.value = t.trim(); gerar(); }, function () {
        $("erro").textContent = "O navegador não deixou colar sozinho. Toque no campo e cole o link.";
        entrada.focus();
      });
    });
  } else $("colar").hidden = true;

  $("copiar").addEventListener("click", function () {
    var falhou = function () {
      getSelection().selectAllChildren($("link"));
      $("copiar").textContent = "Copie o link selecionado";
    };
    if (!navigator.clipboard) return falhou();
    navigator.clipboard.writeText(atual).then(function () { $("copiar").textContent = "Link copiado"; }, falhou);
  });

  if (navigator.share) {
    $("compartilhar").hidden = false;
    $("compartilhar").addEventListener("click", function () {
      navigator.share({ text: "Link de afiliado (publicidade): " + atual }).catch(function () {});
    });
  }

  // Aplicativo instalado no Android: recebe o que foi enviado pelo menu "Compartilhar".
  var q = new URLSearchParams(location.search), recebido = [q.get("url"), q.get("text")].filter(Boolean).join(" ");
  if (recebido) { entrada.value = recebido; history.replaceState(null, "", location.pathname); gerar(); }

  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
})();
