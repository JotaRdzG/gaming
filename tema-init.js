/* Aplica el tema guardado (o el del sistema) antes de pintar, para evitar parpadeos */
  (function () {
    try {
      var t = localStorage.getItem("tema");
      if (t !== "light" && t !== "dark") {
        t = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      }
      document.documentElement.setAttribute("data-theme", t);
    } catch (e) {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  })();

/* Anti-clickjacking: si alguien mete la web dentro de otra, se oculta y se intenta salir del marco.
   (GitHub Pages no permite la cabecera X-Frame-Options, así que es lo mejor que se puede hacer.) */
(function () {
  if (window.top === window.self) return;
  document.documentElement.style.display = "none";
  try { window.top.location.href = window.self.location.href; } catch (e) {}
})();
