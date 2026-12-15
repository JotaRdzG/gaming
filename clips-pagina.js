/* Página de clips: todos los clips, con orden y periodo */
const POR_PAGINA = 24;
let todosClips = [], mostrados = POR_PAGINA;

function pintarClips() {
  const dias = parseInt($("c-periodo").value, 10);
  const orden = $("c-orden").value;
  const limite = dias ? Date.now() - dias * 86400000 : 0;
  const lista = todosClips.filter(c => !limite || (c._f && c._f.getTime() >= limite));
  const tiempo = c => (c._f ? c._f.getTime() : 0);
  lista.sort(orden === "vistas" ? (a, b) => b._v - a._v || tiempo(b) - tiempo(a) : (a, b) => tiempo(b) - tiempo(a) || b._v - a._v);

  const g = $("grid-clips"); g.replaceChildren();
  if (!lista.length) { g.append(el("div", { class: "vacio-lista", text: "No hay clips en este periodo." })); $("c-mas").hidden = true; return; }
  lista.slice(0, mostrados).forEach(c => g.append(tarjetaClip(c)));
  $("c-mas").hidden = lista.length <= mostrados;
  window.observarAnimaciones();
}

async function iniciar() {
  todosClips = await leerClips();
  if (!todosClips.length) { $("clips-vacio").hidden = false; $("clips-filtros").hidden = true; return; }
  ["c-periodo", "c-orden"].forEach(id => $(id).addEventListener("input", () => { mostrados = POR_PAGINA; pintarClips(); }));
  $("c-mas").addEventListener("click", () => { mostrados += POR_PAGINA; pintarClips(); });
  pintarClips();
}
iniciar();
