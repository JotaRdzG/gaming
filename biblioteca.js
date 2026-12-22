/* Página de la biblioteca: estadísticas, filtros, tarjetas y ficha de cada juego */

function opciones(select, valores) {
  [...new Set(valores.filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")).forEach(v => {
    select.append(el("option", { value: v, text: v }));
  });
}

function opcionesAnio() {
  const cuenta = {};
  juegos.forEach(g => { const a = anioDe(g); if (a) cuenta[a] = (cuenta[a] || 0) + 1; });
  const anios = Object.keys(cuenta).sort().reverse();
  anios.forEach(a => $("f-anio").append(el("option", { value: a, text: a + " (" + cuenta[a] + ")" })));
  if (!anios.length) $("f-anio").hidden = true;
}

function filtrar() {
  pintarStats($("stats"), $("f-anio").value);
  const q = $("buscar").value.trim().toLowerCase();
  const pl = $("f-plataforma").value, es = $("f-estado").value, an = $("f-anio").value, ord = $("orden").value;
  let lista = juegos.filter(g =>
    (!q || (g.titulo + " " + (g.etiquetas || "")).toLowerCase().includes(q)) &&
    (!pl || g.plataforma === pl) && (!es || g.estado === es) && (!an || anioDe(g) === an));
  lista.sort((a, b) => {
    if (ord === "reciente") return (b.fecha || "").localeCompare(a.fecha || "");
    return a.titulo.localeCompare(b.titulo, "es");
  });
  pintarGrid(lista);
}

function pintarGrid(lista) {
  const g = $("grid"); g.replaceChildren();
  if (!lista.length) { g.append(el("div", { class: "vacio-lista", text: "No hay juegos con esos filtros." })); return; }
  lista.forEach(j => g.append(crearTarjeta(j, abrirDetalle)));
  window.observarAnimaciones(); // Activa las animaciones
}

function enlaceJuego(j) { return location.origin + location.pathname + "#" + j._slug; }
function abrirDesdeHash() {
  let h = location.hash.slice(1);
  try { h = decodeURIComponent(h); } catch (e) {}
  const j = juegos.find(x => x._slug === h);
  if (j && j !== juegoAbierto) abrirDetalle(j);
}
let juegoAbierto = null;

function abrirDetalle(j) {
  const dlg = $("detalle");
  if (dlg.open) dlg.close();
  juegoAbierto = j;
  const c = $("detalle-contenido"); c.replaceChildren();
  c.append(el("button", { class: "btn sec cerrar", type: "button", text: "Cerrar", onclick: () => dlg.close() }));
  c.append(el("h3", { text: j.titulo }));
  const meta = [j.plataforma, j.estado, j.fecha].filter(Boolean).join(" · ");
  c.append(el("div", { class: "meta", text: meta }));
  
  // --- NUEVO: Filtro de etiquetas clicables ---
  if (j.etiquetas) {
    const contEtiquetas = el("div", { class: "meta" });
    contEtiquetas.append(document.createTextNode("Etiquetas: "));
    j.etiquetas.split(",").forEach(et => {
      const tag = et.trim();
      if (!tag) return;
      const btn = el("button", { 
        class: "chip", 
        type: "button", 
        text: tag, 
        style: "margin-left:6px; font-size:0.8rem; padding: 2px 8px;",
        onclick: () => {
          $("detalle").close();
          $("buscar").value = tag;
          filtrar();
          $("juegos").scrollIntoView(); // Baja a la lista filtrada
        }
      });
      contEtiquetas.append(btn);
    });
    c.append(contEtiquetas);
  }
  // ------------------------------------------

  if ((j.resena || "").trim()) c.append(el("p", { class: "resena", text: j.resena.trim() }));

  const copiar = el("button", { class: "btn sec", type: "button", text: "🔗 Copiar enlace" });
  copiar.addEventListener("click", async () => {
    const url = enlaceJuego(j);
    try { await navigator.clipboard.writeText(url); copiar.textContent = "✔ Enlace copiado"; }
    catch (e) { window.prompt("Copia este enlace:", url); }
    setTimeout(() => { copiar.textContent = "🔗 Copiar enlace"; }, 2000);
  });
  c.append(el("div", { class: "acciones" }, [copiar]));

  const lista = urlPlaylist(j.playlist);
  c.append(el("h4", { text: "Vídeos" }));
  if (lista) c.append(filaVideo("Todos los vídeos de " + j.titulo, lista, "playlist-" + (j._slug || "")));
  else c.append(el("div", { class: "meta", text: "Todavía no hay vídeos de este juego." }));
  try { history.replaceState(null, "", "#" + j._slug); } catch (e) {}
  dlg.showModal();
}

async function iniciar() {
  const r = await cargarJuegos();
  juegos = r.lista;
  if (r.aviso) $("aviso-demo").append(el("div", { class: "aviso", text: r.aviso }));
  asignarSlugs();
  opciones($("f-plataforma"), juegos.map(g => g.plataforma));
  opciones($("f-estado"), juegos.map(g => g.estado));
  opcionesAnio();
  ["buscar", "f-plataforma", "f-estado", "f-anio", "orden"].forEach(id => $(id).addEventListener("input", filtrar));

  // Desde la portada se puede llegar filtrado: biblioteca.html?q=Terror
  const q = new URLSearchParams(location.search).get("q");
  if (q) $("buscar").value = q;
  filtrar();

  abrirDesdeHash();
  window.addEventListener("hashchange", abrirDesdeHash);
}
$("detalle").addEventListener("click", (e) => { if (e.target === $("detalle")) $("detalle").close(); });
$("detalle").addEventListener("close", () => {
  if ($("detalle").open) return; // se está abriendo otro juego
  juegoAbierto = null;
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
});

iniciar();
