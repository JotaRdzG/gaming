/* Configuración de la web: es lo único que tienes que editar (textos, enlaces, hoja de Google) */
const CONFIG = {
  nombre: "JotaRdzG",

  // Tu usuario de Twitch (el que aparece en twitch.tv/TU_USUARIO)
  canalTwitch: "JotaRdzG",

  // true: el reproductor de Twitch solo se carga cuando el visitante pulsa "Cargar el directo"
  // (no se contacta con Twitch ni se guardan sus cookies hasta entonces, pero no se detecta si estás offline).
  // false: se carga siempre y se muestra el banner OFFLINE automáticamente.
  twitchAlPulsar: false,

  // URL del CSV publicado de tu hoja de Google (ver instrucciones).
  // Si lo dejas vacío, se muestran juegos de ejemplo.
  sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSG-KigbMP99PUSKyb8WUKf1OiT7IzujRoHco4NnTT8N5uNNYSleO009GmwnmLxID4h0WRNAxY4gtBu/pub?gid=617540258&single=true&output=csv",

  // Novedades: CSV publicado de la pestaña "noticias" de tu hoja (la rellena n8n con cada vídeo nuevo).
  // Si lo dejas vacío, la sección no aparece.
  noticiasCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSG-KigbMP99PUSKyb8WUKf1OiT7IzujRoHco4NnTT8N5uNNYSleO009GmwnmLxID4h0WRNAxY4gtBu/pub?gid=1216525944&single=true&output=csv",

  // Clips: CSV publicado de la pestaña "clips" de tu hoja (la rellena n8n con los mejores clips de Twitch).
  // Si lo dejas vacío, la sección y la pestaña muestran que aún no hay clips.
  clipsCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSG-KigbMP99PUSKyb8WUKf1OiT7IzujRoHco4NnTT8N5uNNYSleO009GmwnmLxID4h0WRNAxY4gtBu/pub?gid=1207268180&single=true&output=csv",

  // Texto de la portada (edítalo a tu gusto)
  portada: {
    lema: "Me paso los juegos, grito con los sustos y luego Fortnite me recuerda quién manda.",
    sobre: "Hago directos en Twitch, YouTube, Kick y he empezado en Starvios, además subo a YouTube las historias que me paso de principio a fin: God of War, Resident Evil, Tomb Raider, Spider-Man y muchas más, cada una con su lista de vídeos. Entre capítulo y capítulo, puedo tirar de Fortnite y fútbol en Liga Máster. Aquí tienes todos los juegos que han pasado por el canal. Elige uno y empieza por donde quieras. ¡Disfruta!",
    gustos: [
      { icono: "🗡️", nombre: "Aventura y acción", detalle: "Mi terreno favorito: God of War, Ghost of Tsushima, The Last of Us II, Tomb Raider, Uncharted, Jedi... pasados de principio a fin." },
      { icono: "😱", nombre: "Terror", detalle: "Resident Evil (el 2, 3, 4 y Requiem), Silent Hill 2 y Alien Isolation. Se grita, y mucho." },
      { icono: "🦇", nombre: "Superhéroes", detalle: "Los cuatro Batman Arkham y los Spider-Man de Insomniac, de principio a fin." },
      { icono: "🧟", nombre: "Zombis", detalle: "Dying Light, Dying Light 2 y Dead Island 2. Correr, parkour y cabezas que rodar." }
    ]
  },

  // "Lo que más juego" se calcula solo con la columna "etiquetas" de la hoja (los géneros con más juegos).
  // Aquí eliges cuántas tarjetas salen y el icono/nombre de cada etiqueta (sin tildes ni mayúsculas).
  // Si una etiqueta no está en la lista, sale con 🎮 y su nombre tal cual.
  maxGeneros: 4,
  generos: {
    "aventura": { icono: "🗡️", nombre: "Aventura y acción" },
    "terror": { icono: "😱", nombre: "Terror" },
    "super heroe": { icono: "🦇", nombre: "Superhéroes" },
    "zombies": { icono: "🧟", nombre: "Zombis" },
    "sigilo": { icono: "🥷", nombre: "Sigilo" },
    "rpg": { icono: "⚔️", nombre: "RPG" },
    "suspense": { icono: "🔦", nombre: "Suspense" },
    "hack slash": { icono: "🔥", nombre: "Hack and slash" },
    "futbol": { icono: "⚽", nombre: "Fútbol" },
    "battle royale": { icono: "🪂", nombre: "Battle Royale" },
    "extraction shooter": { icono: "🎯", nombre: "Extraction shooter" }
  },

  // Qué estados de la hoja cuentan como "Jugando ahora" y "Lo siguiente"
  // (en minúsculas y sin tildes: "pendiente", "biblioteca"...)
  estadosJugando: ["jugando"],
  estadosSiguiente: ["siguiente"],

  enlaces: [
    { texto: "Twitch",   red: "twitch",   url: "https://www.twitch.tv/JotaRdzG" },
    { texto: "YouTube",  red: "youtube",  url: "https://www.youtube.com/@JotaRdzG" },
    { texto: "Kick",     red: "kick",     url: "https://kick.com/jotardzg" },
    { texto: "Starvios", red: "starvios", url: "https://starvios.com/jotardzg" }
  ]
};

/* Juegos de ejemplo (solo se usan si sheetCsvUrl está vacío) */
const DEMO = [
  { titulo: "Fortnite", plataforma: "PC", estado: "Jugando", nota: "8", fecha: "2026-11-20", horas: "300", etiquetas: "Battle Royale", portada: "" },
  { titulo: "Juego de ejemplo", plataforma: "PC", estado: "Terminado", nota: "9", fecha: "2026-10-05", horas: "25", etiquetas: "Aventura", portada: "" },
  { titulo: "Otro juego", plataforma: "PS5", estado: "Pendiente", nota: "", fecha: "", horas: "", etiquetas: "", portada: "" }
];
