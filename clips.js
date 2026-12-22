/* Clips de Twitch: los añade n8n a la pestaña "clips" de la hoja.
   Columnas: fecha, titulo, url, miniatura, vistas, creador, duracion, visible */

/* Acepta https://clips.twitch.tv/NombreDelClip y https://www.twitch.tv/canal/clip/NombreDelClip */
function idClip(url) {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    let id = "";
    if (h === "clips.twitch.tv") id = u.pathname.slice(1).split("/")[0];
    else if (h === "twitch.tv" || h === "m.twitch.tv") {
      const m = u.pathname.match(/^\/[^/]+\/clip\/([\w-]+)/);
      if (m) id = m[1];
    }
    return /^[\w-]{5,120}$/.test(id) ? id : "";
  } catch (e) { return ""; }
}

/* Lee y limpia las filas de la hoja: solo clips con título, enlace válido y no ocultos */
async function leerClips() {
  if (!CONFIG.clipsCsvUrl) return [];
  let filas;
  try { filas = await cargarCSV(CONFIG.clipsCsvUrl); } catch (e) { return []; }
  const ocultos = ["no", "false", "falso", "0"];
  const vistos = new Set();
  return filas
    .map(f => ({ ...f, _id: idClip(f.url), _f: fechaNoticia(f.fecha), _v: parseInt((f.vistas || "").replace(/\D/g, ""), 10) || 0 }))
    .filter(f => f.titulo && f._id && !ocultos.includes((f.visible || "").trim().toLowerCase()))
    .filter(f => !vistos.has(f._id) && vistos.add(f._id));
}

function tarjetaClip(c) {
  const mini = el("div", { class: "mini" });
  if (/^https:\/\//i.test(c.miniatura || "")) {
    const img = el("img", { alt: "", loading: "lazy", src: c.miniatura });
    img.addEventListener("error", () => img.remove());
    mini.append(img);
  }
  const fecha = c._f ? c._f.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) : "";
  const vistas = c._v ? "👁 " + c._v.toLocaleString("es-ES") : "";
  const meta = [vistas, fecha].filter(Boolean).join(" · ");
  const cuerpo = el("div", { class: "cuerpo" }, [
    el("div", { class: "fecha" }, meta ? [el("span", { text: meta })] : []),
    el("h3", { text: c.titulo }),
    (c.creador || "").trim() ? el("p", { text: "Clip de " + c.creador.trim() }) : ""
  ]);
  return el("button", { class: "nota animar", type: "button", "data-gc": "clip-abrir", onclick: () => abrirClip(c) }, [mini, cuerpo]);
}

/* El reproductor de Twitch solo se carga al abrir el clip */
function abrirClip(c) {
  const dlg = $("detalle"), cont = $("detalle-contenido");
  cont.replaceChildren();
  cont.append(el("button", { class: "btn sec cerrar", type: "button", text: "Cerrar", onclick: () => dlg.close() }));
  cont.append(el("h3", { text: c.titulo }));
  const meta = [c._v ? c._v.toLocaleString("es-ES") + " visitas" : "", (c.creador || "").trim() ? "clip de " + c.creador.trim() : ""].filter(Boolean).join(" · ");
  if (meta) cont.append(el("div", { class: "meta", text: meta }));
  const marco = el("div", { class: "embed" });
  marco.append(el("iframe", {
    src: "https://clips.twitch.tv/embed?clip=" + encodeURIComponent(c._id) + "&parent=" + host + "&autoplay=false",
    allowfullscreen: "true", title: c.titulo
  }));
  cont.append(marco);
  if (safeUrl(c.url)) cont.append(el("div", { class: "acciones" }, [el("a", { class: "btn sec", href: c.url, target: "_blank", rel: "noopener", text: "Abrir en Twitch", "data-gc": "clip-twitch" })]));
  dlg.showModal();
}

/* Al cerrar, se vacía la ventana para que el clip deje de sonar */
$("detalle").addEventListener("close", () => $("detalle-contenido").replaceChildren());
$("detalle").addEventListener("click", (e) => { if (e.target === $("detalle")) $("detalle").close(); });
