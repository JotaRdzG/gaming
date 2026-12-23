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

// Sin mayúsculas ni tildes: "accion" encuentra "Acción"
const norm = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const etiquetasDe = g => String(g.etiquetas || "").split(",").map(t => t.trim()).filter(Boolean);
const FILTROS = { buscar: "q", "f-plataforma": "plataforma", "f-estado": "estado", "f-etiqueta": "etiqueta", "f-anio": "anio", orden: "orden" };

function opcionesEtiqueta() {
  opciones($("f-etiqueta"), juegos.flatMap(etiquetasDe));
  if ($("f-etiqueta").options.length < 2) $("f-etiqueta").hidden = true;
}

// Los filtros viven en la URL para poder compartir la búsqueda (se conservan ?ref= y demás)
function guardarFiltrosEnUrl() {
  try {
    const p = new URLSearchParams(location.search);
    Object.entries(FILTROS).forEach(([id, k]) => {
      const v = $(id).value.trim();
      if (v && !(id === "orden" && v === "titulo")) p.set(k, v); else p.delete(k);
    });
    const s = p.toString();
    history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash);
  } catch (e) {}
}

function hayFiltros() {
  return Object.keys(FILTROS).some(id => id !== "orden" && $(id).value.trim());
}

/* Gráficos de barras sencillos (solo HTML y CSS) con el recuento de juegos por plataforma, año, género y estado */
function contar(valores) {
  const c = {};
  valores.filter(Boolean).forEach(v => { c[v] = (c[v] || 0) + 1; });
  return Object.entries(c);
}
function pintarBarras(destino, titulo, pares, max) {
  if (!pares.length) return;
  const ordenados = pares.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es")).slice(0, max);
  const tope = ordenados[0][1];
  const caja = el("div", { class: "grafico" }, [el("h4", { text: titulo })]);
  ordenados.forEach(([nombre, n]) => {
    caja.append(el("div", { class: "barra" }, [
      el("span", { class: "barra-nombre", text: nombre }),
      el("span", { class: "barra-pista" }, [el("span", { class: "barra-valor", style: "width:" + Math.max(4, Math.round(n / tope * 100)) + "%" })]),
      el("span", { class: "barra-n", text: String(n) })
    ]));
  });
  destino.append(caja);
}
function pintarGraficos() {
  const d = $("graficos-grid"); d.replaceChildren();
  pintarBarras(d, "Por estado", contar(juegos.map(g => g.estado)), 6);
  pintarBarras(d, "Por plataforma", contar(juegos.map(g => g.plataforma)), 8);
  pintarBarras(d, "Géneros más jugados", contar(juegos.flatMap(etiquetasDe)), 8);
  pintarBarras(d, "Juegos por año", contar(juegos.map(anioDe)), 8);
  if (!d.children.length) $("graficos").hidden = true;
}

function filtrar() {
  pintarStats($("stats"), $("f-anio").value);
  const q = norm($("buscar").value.trim());
  const pl = $("f-plataforma").value, es = $("f-estado").value, et = $("f-etiqueta").value, an = $("f-anio").value, ord = $("orden").value;
  let lista = juegos.filter(g =>
    (!q || norm(g.titulo + " " + (g.etiquetas || "")).includes(q)) &&
    (!pl || g.plataforma === pl) && (!es || g.estado === es) &&
    (!et || etiquetasDe(g).includes(et)) && (!an || anioDe(g) === an));
  lista.sort((a, b) => {
    if (ord === "reciente") return (b.fecha || "").localeCompare(a.fecha || "");
    return a.titulo.localeCompare(b.titulo, "es");
  });
  $("contador").textContent = hayFiltros()
    ? lista.length + " de " + juegos.length + " juegos"
    : juegos.length + " juegos";
  $("limpiar").hidden = !hayFiltros();
  guardarFiltrosEnUrl();
  pintarGrid(lista);
}

function limpiarFiltros() {
  Object.keys(FILTROS).forEach(id => { $(id).value = id === "orden" ? "titulo" : ""; });
  filtrar();
}

function pintarGrid(lista) {
  const g = $("grid"); g.replaceChildren();
  if (!lista.length) {
    g.append(el("div", { class: "vacio-lista", text: "No hay juegos con esos filtros." }));
    return;
  }
  lista.forEach(j => g.append(crearTarjeta(j, abrirDetalle)));
  window.observarAnimaciones(); // Activa las animaciones
}

function enlaceJuego(j) { return location.origin + location.pathname + "#" + j._slug; }
// Se comparte la página estática del juego: así X, Discord y Google ven su título e imagen
function enlaceCompartir(j) { return location.origin + location.pathname.replace(/[^/]*$/, "") + "juego/" + j._slug + ".html?ref=compartir"; }
const TITULO_PAGINA = document.title;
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
          limpiarFiltros();
          $("f-etiqueta").value = tag;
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

  // Compartir: el enlace lleva ?ref=compartir para ver en las estadísticas qué visitas vienen de ahí
  const url = enlaceCompartir(j);
  const texto = j.titulo + " · biblioteca de JotaRdzG";
  const acciones = el("div", { class: "acciones" });
  // Logos en SVG fijo del código (no vienen de la hoja)
  const ICONOS = {
    x: { color: "currentColor", d: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" },
    whatsapp: { color: "#25D366", d: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" }
  };
  const botonRed = (tipo, nombre, href, gc) => {
    const a = el("a", {
      class: "btn sec icono", href, target: "_blank", rel: "noopener noreferrer",
      "aria-label": "Compartir en " + nombre, title: "Compartir en " + nombre, "data-gc": gc + j._slug
    });
    a.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="' + ICONOS[tipo].color + '" aria-hidden="true" focusable="false"><path d="' + ICONOS[tipo].d + '"/></svg>';
    return a;
  };
  acciones.append(
    botonRed("x", "X", "https://twitter.com/intent/tweet?text=" + encodeURIComponent(texto) + "&url=" + encodeURIComponent(url), "compartir-x-"),
    botonRed("whatsapp", "WhatsApp", "https://wa.me/?text=" + encodeURIComponent(texto + " " + url), "compartir-whatsapp-")
  );
  const copiar = el("button", { class: "btn sec", type: "button", text: "🔗 Copiar enlace", "data-gc": "compartir-copiar-" + j._slug });
  copiar.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(url); copiar.textContent = "✔ Enlace copiado"; }
    catch (e) { window.prompt("Copia este enlace:", url); }
    setTimeout(() => { copiar.textContent = "🔗 Copiar enlace"; }, 2000);
  });
  acciones.append(copiar);
  c.append(acciones);

  const lista = urlPlaylist(j.playlist);
  c.append(el("h4", { text: "Vídeos" }));
  if (lista) c.append(filaVideo("Todos los vídeos de " + j.titulo, lista, "playlist-" + (j._slug || "")));
  else c.append(el("div", { class: "meta", text: "Todavía no hay vídeos de este juego." }));
  try { history.replaceState(null, "", "#" + j._slug); } catch (e) {}
  document.title = j.titulo + " · Biblioteca · JotaRdzG";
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
  opcionesEtiqueta();
  pintarGraficos();
  Object.keys(FILTROS).forEach(id => $(id).addEventListener("input", filtrar));
  $("limpiar").addEventListener("click", limpiarFiltros);

  // Se puede llegar filtrado desde un enlace: biblioteca.html?q=Terror&plataforma=PC
  const p = new URLSearchParams(location.search);
  Object.entries(FILTROS).forEach(([id, k]) => {
    const v = p.get(k);
    if (!v) return;
    const campo = $(id);
    campo.value = v;
    if (campo.tagName === "SELECT" && campo.value !== v) campo.value = ""; // valor que ya no existe
  });
  filtrar();

  abrirDesdeHash();
  window.addEventListener("hashchange", abrirDesdeHash);
}
$("detalle").addEventListener("click", (e) => { if (e.target === $("detalle")) $("detalle").close(); });
$("detalle").addEventListener("close", () => {
  if ($("detalle").open) return; // se está abriendo otro juego
  juegoAbierto = null;
  document.title = TITULO_PAGINA;
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
});

iniciar();
