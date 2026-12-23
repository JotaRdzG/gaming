/* Pie de página común. Sustituye el texto básico de <footer> añadiendo los enlaces al código y la licencia.
   Si JavaScript no carga, se queda el texto original del HTML. */
(function () {
  var pie = document.querySelector("footer");
  if (!pie || !document.currentScript) return;
  var ext = function (txt, url, gc) { return '<a href="' + url + '" target="_blank" rel="noopener noreferrer" data-gc="pie-' + gc + '">' + txt + "</a>"; };

  pie.className = "pie";
  pie.innerHTML =
    '<p class="pie-bajo">© ' + new Date().getFullYear() + " JotaRdzG · Estadísticas anónimas y sin cookies (GoatCounter) · " +
      ext("Código en GitHub", "https://github.com/JotaRdzG/gaming", "github") + " · " + ext("Licencia MIT", "https://github.com/JotaRdzG/gaming/blob/main/LICENSE", "licencia") + "</p>";
})();
