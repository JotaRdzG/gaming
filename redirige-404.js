/* Si alguien abre /gaming/juego/<slug>.html de un juego que aún no tiene página (se generan cada hora),
   se le lleva a su ficha en la biblioteca en lugar de enseñarle un error. */
(function () {
  var m = location.pathname.match(/\/juego\/([a-z0-9-]+)\.html$/);
  if (!m) return;
  var ref = new URLSearchParams(location.search).get("ref");
  location.replace("/gaming/biblioteca.html" + (ref ? "?ref=" + encodeURIComponent(ref) : "") + "#" + m[1]);
})();
