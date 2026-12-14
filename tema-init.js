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
