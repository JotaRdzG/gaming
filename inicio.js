/* Página de inicio: portada, novedades, jugando ahora, géneros, directo y resumen de la biblioteca */

/* Enlaces antiguos (/#arc-raiders, /#juegos): ahora la biblioteca vive en su propia página */
const hashInicial = (() => { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return location.hash.slice(1); } })();
const redirigido = !["", "inicio", "directo"].includes(hashInicial);
if (redirigido) {
  location.replace("biblioteca.html" + (hashInicial === "juegos" ? "" : "#" + encodeURIComponent(hashInicial)));
}

/* --- Botones de redes sociales (color y logo de cada una) --- */
const REDES = {
  twitch:   { color: "#9146FF", texto: "#fff",    svg: '<path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.43l-3 3v-3H6.857V1.714h13.714Z"/>' },
  youtube:  { color: "#FF0000", texto: "#fff",    svg: '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>' },
  kick:     { color: "#53FC18", texto: "#0b0e0f", svg: '<path d="M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8Z"/>' },
  starvios: { color: "#FF3D9A", texto: "#fff", svg: '<path d="M12 1.5l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.8l7.1-.7z"/>' }
};
function botonRed(e, clase) {
  const r = REDES[e.red];
  const attrs = { class: clase + (r ? " red" : ""), href: e.url, target: "_blank", rel: "noopener", "data-gc": "red-" + (e.red || "enlace") };
  if (r) attrs.style = "--rc:" + r.color + ";--rt:" + r.texto;
  const a = el("a", attrs);
  if (r) {
    const ic = el("span", { "aria-hidden": "true", style: "display:inline-flex" });
    ic.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + r.svg + '</svg>'; // SVG fijo del código, no viene de la hoja
    a.append(ic);
  }
  a.append(document.createTextNode(e.texto));
  return a;
}

/* --- Reproductor de Twitch --- */
function cargarTwitchAhora(canal) {
  const destino = $("twitch-embed");
  const offline = $("offline");

  // Si el script de Twitch no carga (bloqueador de anuncios, etc.),
  // se muestra el reproductor simple, sin detección de directo.
  const reproductorSimple = () => {
    destino.replaceChildren(el("iframe", {
      src: "https://player.twitch.tv/?channel=" + encodeURIComponent(canal) + "&parent=" + host + "&muted=true",
      allowfullscreen: "true",
      title: "Directo de Twitch"
    }));
  };

  const s = el("script", { src: "https://player.twitch.tv/js/embed/v1.js" });
  s.onload = () => {
    try {
      const player = new Twitch.Player("twitch-embed", {
        channel: canal,
        parent: [host],
        width: "100%",
        height: "100%",
        muted: true,
        autoplay: true
      });
      player.addEventListener(Twitch.Player.ONLINE, () => {
        offline.classList.remove("visible");
        document.title = "🔴 EN DIRECTO - " + CONFIG.nombre; // Título dinámico
      });
      player.addEventListener(Twitch.Player.OFFLINE, () => {
        offline.classList.add("visible");
        document.title = CONFIG.nombre; // Vuelve al título normal
      });
    } catch (e) { reproductorSimple(); }
  };
  s.onerror = reproductorSimple;
  document.head.append(s);
}

/* Con twitchAlPulsar, primero se muestra una tarjeta y el reproductor se carga al pulsar el botón */
function cargarTwitch(canal) {
  if (!CONFIG.twitchAlPulsar) return cargarTwitchAhora(canal);
  const boton = el("button", { class: "btn", type: "button", text: "▶ Cargar el directo" });
  boton.addEventListener("click", () => { $("twitch-embed").replaceChildren(); cargarTwitchAhora(canal); });
  $("twitch-embed").replaceChildren(el("div", { class: "previo" }, [
    el("h3", { text: "Directo de Twitch" }),
    el("p", { text: "Pulsa para cargar el reproductor. Hasta entonces no se conecta con Twitch." }),
    boton
  ]));
}

/* --- Portada --- */
function pintarPortada() {
  const p = CONFIG.portada;
  document.title = CONFIG.nombre;
  $("marca").textContent = CONFIG.nombre;
  $("titulo").textContent = CONFIG.nombre;
  $("lema").textContent = p.lema;
  $("sobre").textContent = p.sobre;

  $("botones").append(
    el("a", { class: "btn", href: "#directo", text: "Ver el directo", "data-gc": "portada-directo" }),
    el("a", { class: "btn sec", href: "biblioteca.html", text: "Biblioteca de juegos", "data-gc": "portada-biblioteca" })
  );

  p.gustos.forEach(g => {
    $("gustos").append(el("div", { class: "gusto" }, [
      el("div", { class: "icono", text: g.icono }),
      el("h3", { text: g.nombre }),
      el("p", { text: g.detalle })
    ]));
  });

  $("sociales").append(el("span", { class: "lbl", text: "Sígueme en:" }));
  CONFIG.enlaces.forEach(e => {
    if (safeUrl(e.url)) $("sociales").append(botonRed(e, "chip"));
  });

  // Directo
  const canal = CONFIG.canalTwitch;
  const urlTwitch = "https://www.twitch.tv/" + encodeURIComponent(canal);
  $("offline-twitch").setAttribute("href", urlTwitch);
  cargarTwitch(canal);
}

/* --- Lo que más juego: se calcula con las etiquetas de la hoja; cada tarjeta abre la biblioteca filtrada --- */
function pintarGeneros() {
  const norm = t => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const grupos = {};
  juegos.forEach(j => {
    const vistos = new Set();
    (j.etiquetas || "").split(",").forEach(raw => {
      const et = raw.trim(), k = norm(et);
      if (!k || vistos.has(k)) return;
      vistos.add(k);
      (grupos[k] = grupos[k] || { etiqueta: et, juegos: [] }).juegos.push(j);
    });
  });
  const top = Object.entries(grupos)
    .sort((a, b) => b[1].juegos.length - a[1].juegos.length || a[0].localeCompare(b[0], "es"))
    .slice(0, CONFIG.maxGeneros || 4);
  if (!top.length) return; // sin etiquetas: se queda el texto fijo de CONFIG.portada.gustos
  const cont = $("gustos"); cont.replaceChildren();
  top.forEach(([k, g]) => {
    const info = (CONFIG.generos || {})[k] || {};
    const n = g.juegos.length;
    const ej = g.juegos.slice(0, 3).map(x => x.titulo).join(", ");
    const tarjeta = el("button", { class: "gusto", type: "button", title: "Ver estos juegos en la biblioteca", "data-gc": "genero-" + slugify(k) }, [
      el("div", { class: "icono", text: info.icono || "🎮" }),
      el("h3", { text: info.nombre || g.etiqueta }),
      el("p", { class: "num", text: n + (n === 1 ? " juego" : " juegos") }),
      el("p", { class: "ej", text: ej + (n > 3 ? "…" : "") }),
      el("span", { class: "ver", text: "Ver en la biblioteca →" })
    ]);
    tarjeta.addEventListener("click", () => {
      location.href = "biblioteca.html?q=" + encodeURIComponent(g.etiqueta);
    });
    cont.append(tarjeta);
  });
}

/* La ficha de cada juego está en la página de la biblioteca */
function irAFicha(j) { location.href = "biblioteca.html#" + j._slug; }

/* --- Jugando ahora / Lo siguiente (salen solos de la columna "estado") --- */
function pintarAhora() {
  const est = j => claseEstado(j.estado);
  const jug = juegos.filter(j => CONFIG.estadosJugando.includes(est(j)));
  const sig = juegos.filter(j => CONFIG.estadosSiguiente.includes(est(j)));
  if (jug.length) {
    jug.forEach(j => $("ahora-jugando").append(crearTarjeta(j, irAFicha)));
    $("ahora-j").hidden = false;
  }
  if (sig.length) {
    sig.slice(0, 8).forEach(j => $("ahora-siguiente").append(
      el("button", { class: "chip", type: "button", text: j.titulo, "data-gc": "siguiente-" + (j._slug || ""), onclick: () => irAFicha(j) })));
    if (sig.length > 8) $("ahora-siguiente").append(el("span", { class: "mas", text: "y " + (sig.length - 8) + " más en la biblioteca" }));
    $("ahora-s").hidden = false;
  }
  
  // NUEVO: Pequeño retraso para asegurar que el navegador ya ha pintado el contenedor
  setTimeout(() => {
    window.observarAnimaciones();
  }, 100);
}

/* --- Últimos clips: los 3 más recientes (a igualdad de fecha, el más visto) --- */
async function cargarClipsInicio() {
  const lista = await leerClips();
  if (!lista.length) return;
  const tiempo = c => (c._f ? c._f.getTime() : 0);
  lista.sort((a, b) => tiempo(b) - tiempo(a) || b._v - a._v);
  lista.slice(0, 3).forEach(c => $("clips-lista").append(tarjetaClip(c)));
  $("clips-home").hidden = false;
  window.observarAnimaciones();
}

/* --- Novedades: cada vídeo nuevo de YouTube que añade n8n a la pestaña "noticias" --- */
function idYoutube(url) {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    if (h === "youtu.be") return u.pathname.slice(1).split("/")[0];
    if (h === "youtube.com" || h === "m.youtube.com") {
      if (u.pathname === "/watch") return u.searchParams.get("v") || "";
      const m = u.pathname.match(/^\/(shorts|live|embed)\/([\w-]+)/);
      if (m) return m[2];
    }
  } catch (e) {}
  return "";
}

function tarjetaNoticia(n, extra) {
  const srcs = [
    "https://i.ytimg.com/vi/" + n._id + "/maxresdefault.jpg",
    "https://i.ytimg.com/vi/" + n._id + "/hqdefault.jpg"
  ];
  let k = 0;
  const img = el("img", { alt: "", loading: "lazy" });
  const siguiente = () => { if (k < srcs.length) img.src = srcs[k++]; };
  img.addEventListener("error", siguiente);
  // YouTube devuelve una imagen diminuta cuando no existe la versión grande
  img.addEventListener("load", () => { if (img.naturalWidth <= 120) siguiente(); });
  siguiente();

  const dias = n._f ? (Date.now() - n._f.getTime()) / 86400000 : 999;
  const esNuevo = dias >= -1 && dias <= 7;
  const fecha = n._f ? n._f.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) : "";
  const cuerpo = el("div", { class: "cuerpo" }, [
    el("div", { class: "fecha" }, [esNuevo ? el("span", { class: "nuevo", text: "NUEVO" }) : "", fecha ? el("span", { text: fecha }) : ""]),
    el("h3", { text: n.titulo }),
    (n.texto || "").trim() ? el("p", { text: n.texto.trim() }) : ""
  ]);
  // Añadida la clase "animar"
  return el("a", { class: "nota animar" + (extra ? " extra" : ""), href: n.url, target: "_blank", rel: "noopener", "data-gc": "novedad-youtube" },
    [el("div", { class: "mini" }, [img]), cuerpo]);
}

async function cargarNoticias() {
  if (!CONFIG.noticiasCsvUrl) return;
  let filas;
  try { filas = await cargarCSV(CONFIG.noticiasCsvUrl); } catch (e) { return; }
  const ocultos = ["no", "false", "falso", "0"];
  const items = filas
    .map((f, i) => ({ ...f, _i: i, _id: idYoutube(f.url), _f: fechaNoticia(f.fecha) }))
    .filter(f => f.titulo && safeUrl(f.url) && /^[\w-]{6,20}$/.test(f._id) && !ocultos.includes((f.visible || "").trim().toLowerCase()));
  if (!items.length) return;
  // Más reciente primero; a igualdad de fecha, la última fila añadida
  items.sort((a, b) => ((b._f ? b._f.getTime() : 0) - (a._f ? a._f.getTime() : 0)) || (b._i - a._i));

  // --- NUEVO: Actualizar Open Graph con el último vídeo ---
  if (items.length > 0) {
    const ultimo = items[0];
    document.querySelector('meta[property="og:title"]').setAttribute("content", ultimo.titulo + " · JotaRdzG");
    document.querySelector('meta[property="og:description"]').setAttribute("content", ultimo.texto || "Nuevo vídeo en el canal de JotaRdzG");
    document.querySelector('meta[property="og:image"]').setAttribute("content", "https://i.ytimg.com/vi/" + ultimo._id + "/maxresdefault.jpg");
  }
  // -----------------------------------------------------------

  // Visibles: los vídeos de los últimos 7 días (si no hay ninguno, el más reciente). El resto, en "Ver anteriores".
  const lista = items.slice(0, 12);
  const reciente = n => n._f && (Date.now() - n._f.getTime()) / 86400000 <= 7;
  let visibles = lista.filter(reciente).length || 1;
  lista.forEach((n, i) => $("noticias-lista").append(tarjetaNoticia(n, i >= visibles)));
  if (lista.length > visibles) {
    const b = $("noticias-mas");
    b.hidden = false;
    b.addEventListener("click", () => {
      const abierto = $("noticias-lista").classList.toggle("mostrando-todo");
      b.textContent = abierto ? "Ver menos" : "Ver anteriores";
    });
  }
  $("noticias").hidden = false;
  window.observarAnimaciones(); // Activa las animaciones
}

async function iniciar() {
  pintarPortada();
  cargarNoticias();
  cargarClipsInicio();

  juegos = (await cargarJuegos()).lista;
  asignarSlugs();
  pintarAhora();
  pintarGeneros();
}

if (!redirigido) iniciar();
