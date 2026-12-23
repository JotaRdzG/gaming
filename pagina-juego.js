/* Páginas estáticas de cada juego (juego/<slug>.html): solo cuenta los clics marcados con data-gc en GoatCounter */
document.addEventListener("click", ev => {
  const t = ev.target.closest && ev.target.closest("[data-gc]");
  if (!t || !window.goatcounter || typeof goatcounter.count !== "function") return;
  const n = t.getAttribute("data-gc");
  goatcounter.count({ path: "clic/" + n, title: n, event: true });
});

// Pie de página común (mismo fichero que usan las demás páginas)
(function () {
  if (!document.currentScript) return;
  var s = document.createElement("script");
  s.src = new URL("pie.js?v=20261230", document.currentScript.src).href;
  document.body.appendChild(s);
})();
