/* Pie de página común. Sustituye el texto básico de <footer> por enlaces útiles.
   Si JavaScript no carga, se queda el texto original del HTML. */
(function () {
  var pie = document.querySelector("footer");
  if (!pie || !document.currentScript) return;
  var base = new URL("./", document.currentScript.src).href; // raíz de la web, valga la página que valga
  var ext = function (txt, url, gc) { return '<a href="' + url + '" target="_blank" rel="noopener noreferrer" data-gc="pie-' + gc + '">' + txt + "</a>"; };
  var web = function (txt, ruta, gc) { return '<a href="' + base + ruta + '" data-gc="pie-' + gc + '">' + txt + "</a>"; };

  pie.className = "pie";
  pie.innerHTML =
    '<div class="wrap">' +
      '<div class="pie-cols">' +
        '<div class="pie-marca"><strong>JotaRdzG</strong><p>Gameplays, directos y clips. Todo lo que juego, ordenado por juego.</p></div>' +
        '<div class="pie-col" role="group" aria-label="Páginas de la web"><h2>La web</h2>' +
          web("Inicio", "", "inicio") + web("Biblioteca", "biblioteca.html", "biblioteca") + web("Clips", "clips.html", "clips") +
        "</div>" +
        '<div class="pie-col" role="group" aria-label="Redes sociales"><h2>Sígueme</h2>' +
          ext("Twitch", "https://www.twitch.tv/JotaRdzG", "twitch") + ext("YouTube", "https://www.youtube.com/@JotaRdzG", "youtube") +
          ext("X", "https://x.com/JotaRdzG", "x") + ext("Kick", "https://kick.com/jotardzg", "kick") + ext("Starvios", "https://starvios.com/jotardzg", "starvios") +
        "</div>" +
      "</div>" +
      '<p class="pie-bajo">© ' + new Date().getFullYear() + " JotaRdzG · Estadísticas anónimas y sin cookies (GoatCounter) · " +
        ext("Código en GitHub", "https://github.com/JotaRdzG/gaming", "github") + " · " + ext("Licencia MIT", "https://github.com/JotaRdzG/gaming/blob/main/LICENSE", "licencia") + "</p>" +
    "</div>";
})();
