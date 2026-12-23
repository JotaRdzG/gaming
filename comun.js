/* Código común a todas las páginas */
const $ = (id) => document.getElementById(id);
const host = location.hostname;
let juegos = [];

function el(tag, props = {}, children = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "text") n.textContent = v;
    else if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  [].concat(children).forEach(c => n.append(c));
  return n;
}

function safeUrl(u) {
  try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:"; }
  catch (e) { return false; }
}

/* Devuelve la URL de la carátula de un juego:
   1) columna "portada": una URL completa o una ruta del repositorio (ej. img/fortnite.jpg)
   2) si no hay, y la columna "steam" tiene el número de la tienda de Steam, la de Steam
   3) si no, devuelve [] y se muestra la inicial del juego */
function urlPortada(j) {
  const lista = [];
  const p = (j.portada || "").trim();
  if (p) {
    try {
      const u = new URL(p, location.href);
      if (u.protocol === "https:" || u.protocol === "http:") lista.push({ src: u.href, ajuste: "cover" });
    } catch (e) {}
  }
  const id = (j.steam || "").trim();
  if (/^\d+$/.test(id)) {
    const base = "https://cdn.akamai.steamstatic.com/steam/apps/" + id + "/";
    lista.push({ src: base + "header.jpg", ajuste: "cover" });
    lista.push({ src: base + "capsule_616x353.jpg", ajuste: "cover" });
    lista.push({ src: base + "library_hero.jpg", ajuste: "cover" });
  }
  return lista;
}

/* --- Tema claro / oscuro --- */
function aplicarTema(t, guardar) {
  document.documentElement.setAttribute("data-theme", t);
  // El texto se oculta en pantallas estrechas (solo queda el icono) para que el botón no se salga del menú
  $("tema").replaceChildren(
    el("span", { "aria-hidden": "true", text: t === "dark" ? "☀️" : "🌙" }),
    el("span", { class: "tx", text: t === "dark" ? " Modo claro" : " Modo oscuro" })
  );
  if (guardar) { try { localStorage.setItem("tema", t); } catch (e) {} }
}
$("tema").addEventListener("click", () => {
  const actual = document.documentElement.getAttribute("data-theme");
  aplicarTema(actual === "dark" ? "light" : "dark", true);
});
aplicarTema(document.documentElement.getAttribute("data-theme") || "dark", false);

/* --- CSV --- */
function parseCSV(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); cur = ""; rows.push(row); row = [];
    } else cur += c;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim() !== ""));
}

function toObjects(rows) {
  if (!rows.length) return [];
  const head = rows[0].map(h => h.trim().toLowerCase());
  return rows.slice(1).map(r => {
    const o = {};
    head.forEach((h, i) => o[h] = (r[i] || "").trim());
    return o;
  });
}

async function cargarCSV(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return toObjects(parseCSV(await res.text()));
}

function embedSrc(url) {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    if (h === "youtube.com" || h === "m.youtube.com") {
      const lista = u.searchParams.get("list");
      if (u.pathname === "/playlist" && lista) return "https://www.youtube-nocookie.com/embed/videoseries?list=" + encodeURIComponent(lista);
      const v = u.searchParams.get("v");
      if (u.pathname === "/watch" && v) return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v);
      const m = u.pathname.match(/^\/(shorts|live|embed)\/([\w-]+)/);
      if (m) return "https://www.youtube-nocookie.com/embed/" + m[2];
    }
    if (h === "youtu.be") return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(u.pathname.slice(1));
    if (h === "twitch.tv" || h === "m.twitch.tv") {
      const m = u.pathname.match(/^\/videos\/(\d+)/);
      if (m) return "https://player.twitch.tv/?video=v" + m[1] + "&parent=" + host + "&autoplay=false";
      const c = u.pathname.match(/^\/[^/]+\/clip\/([\w-]+)/);
      if (c) return "https://clips.twitch.tv/embed?clip=" + c[1] + "&parent=" + host + "&autoplay=false";
    }
  } catch (e) {}
  return null;
}

function claseEstado(e) { return (e || "").toLowerCase().replace(/[^a-z]/g, ""); }
function anioDe(j) { const m = (j.fecha || "").match(/\d{4}/); return m ? m[0] : ""; }

function pintarStats(destino, an) {
  const base = an ? juegos.filter(g => anioDe(g) === an) : juegos;
  // Juegos que tienen lista de reproducción
  const conVideos = base.filter(g => urlPlaylist(g.playlist)).length;
  const datos = [
    [base.length, "Juegos"],
    [base.filter(g => claseEstado(g.estado) === "terminado").length, "Terminados"],
    [base.filter(g => claseEstado(g.estado) === "jugando").length, "Jugando"],
    [conVideos, "Con vídeos"]
  ];
  if (!an) {
    const y = String(new Date().getFullYear());
    const n = juegos.filter(g => claseEstado(g.estado) === "terminado" && anioDe(g) === y).length;
    if (n) datos.splice(2, 0, [n, "Terminados en " + y]);
  }
  const s = destino; s.replaceChildren();
  datos.forEach(([n, t]) => s.append(el("div", { class: "stat" }, [el("b", { text: String(n) }), el("span", { text: t })])));
}

/* Tarjeta de un juego: título y carátula entera sobre fondo desenfocado. alClic(j) decide qué pasa al pulsarla */
function crearTarjeta(j, alClic) {
  const cover = el("div", { class: "cover" });
  const inicial = (j.titulo || "?").charAt(0).toUpperCase();
  const candidatos = urlPortada(j);
  if (candidatos.length) {
    let i = 0;
    const fondo = el("div", { class: "fondo" });
    const img = el("img", { alt: "Carátula de " + j.titulo, loading: "lazy" });
    const probar = () => {
      if (i >= candidatos.length) { fondo.remove(); img.remove(); cover.append(el("span", { text: inicial })); return; }
      img.src = candidatos[i++].src;
    };
    // Si una imagen no carga, se prueba la siguiente; si no queda ninguna, la inicial del juego
    img.addEventListener("error", probar);
    img.addEventListener("load", () => {
      fondo.style.backgroundImage = 'url("' + img.src + '")';
      fondo.classList.add("listo");
    });
    cover.append(fondo, img);
    probar();
  } else cover.textContent = inicial;
  // Añadida la clase "animar"
  return el("button", { class: "card animar", type: "button", "data-gc": "juego-" + (j._slug || slugify(j.titulo)), onclick: () => alClic(j) }, [el("h3", { text: j.titulo, title: j.titulo }), cover]);
}

/* --- Enlaces directos: cada juego tiene su propia dirección (#nombre-del-juego) --- */
function slugify(t) {
  return (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "juego";
}
const SLUGS_RESERVADOS = ["inicio", "directo", "juegos", "biblioteca", "novedades", "titulo", "lema", "sobre", "botones", "gustos", "sociales", "player", "offline", "stats", "buscar", "orden", "grid", "tema", "marca", "detalle", "aviso-demo"];
function asignarSlugs() {
  const usados = new Set();
  juegos.forEach(j => {
    let base = slugify(j.titulo);
    if (SLUGS_RESERVADOS.includes(base)) base += "-juego"; // no chocar con las secciones de la web
    let s = base, n = 2;
    while (usados.has(s)) s = base + "-" + (n++);
    usados.add(s); j._slug = s;
  });
}

function filaVideo(titulo, url, gc) {
  const cont = el("div");
  const src = embedSrc(url);
  const botones = el("div", { class: "row", style: "margin:0" });
  
  if (src) {
    let abierto = null;
    let observerVideo = null;

    botones.append(el("button", {
      class: "btn", type: "button", text: "▶ Ver aquí", ...(gc ? { "data-gc": gc + "-ver" } : {}),
      onclick: (ev) => {
        // Si ya está abierto, lo cerramos
        if (abierto) { 
          if (observerVideo) observerVideo.disconnect();
          abierto.remove(); 
          abierto = null; 
          ev.target.textContent = "▶ Ver aquí"; 
          return; 
        }
        
        // Creamos un contenedor vacío (placeholder)
        abierto = el("div", { class: "embed-placeholder", text: "Cargando vídeo..." });
        cont.append(abierto); 
        ev.target.textContent = "Ocultar";

        // Creamos el observador para cargar el iframe solo cuando sea visible
        observerVideo = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              // Sustituimos el placeholder por el iframe real
              const iframe = el("iframe", { src, allowfullscreen: "true", title: titulo });
              abierto.replaceChildren(iframe);
              abierto.className = "embed"; // Cambiamos la clase para que tenga el estilo del iframe
              observerVideo.disconnect(); // Dejamos de observar
            }
          });
        }, { rootMargin: "200px" }); // Empieza a cargar 200px antes de que sea visible

        observerVideo.observe(abierto);
      }
    }));
  }
  
  botones.append(el("a", { class: "btn sec", href: url, target: "_blank", rel: "noopener", text: "Abrir", ...(gc ? { "data-gc": gc + "-abrir" } : {}) }));
  cont.prepend(el("div", { class: "video-item" }, [el("span", { text: titulo }), botones]));
  return cont;
}

function urlPlaylist(s) {
  s = (s || "").trim();
  if (!s) return "";
  if (/^(PL|UU|OL|FL|LL)[\w-]{10,}$/.test(s)) return "https://www.youtube.com/playlist?list=" + s;
  try {
    const u = new URL(s);
    const id = u.searchParams.get("list");
    const h = u.hostname.replace(/^www\./, "");
    if ((u.protocol === "https:" || u.protocol === "http:") && (h === "youtube.com" || h === "m.youtube.com") && id) {
      return "https://www.youtube.com/playlist?list=" + encodeURIComponent(id);
    }
  } catch (e) {}
  return "";
}

/* Acepta 2026-12-11, 2026-12-11T10:00:00Z y 11/12/2026 (formato de Google Sheets en español) */
function fechaNoticia(f) {
  f = (f || "").trim();
  if (!f) return null;
  let m = f.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = f.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  const d = new Date(f);
  return isNaN(d) ? null : d;
}

/* Carga los juegos de la hoja (o los de ejemplo si no hay hoja configurada) */
async function cargarJuegos() {
  if (!CONFIG.sheetCsvUrl) {
    return { lista: DEMO, aviso: "Mostrando juegos de ejemplo. Configura sheetCsvUrl para usar tu hoja de Google." };
  }
  try { return { lista: (await cargarCSV(CONFIG.sheetCsvUrl)).filter(g => g.titulo), aviso: "" }; }
  catch (e) { return { lista: [], aviso: "No se pudo cargar la hoja de cálculo. Revisa que esté publicada como CSV." }; }
}

/* --- Animación de entrada de las tarjetas --- */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      const t = entry.target;
      setTimeout(() => t.classList.remove("animar", "visible"), 700); // devuelve el efecto al pasar el ratón
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

window.observarAnimaciones = () => {
  document.querySelectorAll('.animar:not(.visible)').forEach(el => observer.observe(el));
};

/* --- Estadísticas (GoatCounter, sin cookies): cuenta los clics en elementos con data-gc="nombre" --- */
document.addEventListener("click", ev => {
  const t = ev.target.closest && ev.target.closest("[data-gc]");
  if (!t || !window.goatcounter || typeof goatcounter.count !== "function") return;
  const n = t.getAttribute("data-gc");
  goatcounter.count({ path: "clic/" + n, title: n, event: true });
});
