# 🎮 JotaRdzG · Gaming

Web personal del canal de **JotaRdzG** (Twitch, YouTube, Kick y Starvios): un escaparate con **todos los juegos que han pasado por el canal**, cada uno con su lista de vídeos, además del directo, las novedades y los mejores momentos en clips.

🌐 **Web:** <https://jotardzg.github.io/gaming>

Es una web estática, gratuita y sin servidor propio: se publica con **GitHub Pages**, y todo el contenido se escribe en una **hoja de Google** que la web lee sola. Cuando se añade un juego, se sube un vídeo o se hace un clip, la web se actualiza sin tocar código.

---

## ¿Qué ofrece la web?

| Página | Qué contiene |
|---|---|
| **Inicio** (`index.html`) | Presentación del canal, **Novedades** (los vídeos de los últimos 7 días), **Últimos clips**, **Jugando ahora**, **Lo siguiente**, **Lo que más juego** y el **directo de Twitch** (con aviso de OFFLINE). |
| **Biblioteca** (`biblioteca.html`) | Todos los juegos del canal con carátula. Buscador sin tildes ni mayúsculas, filtros por plataforma, estado, etiqueta y año, contador de resultados, un panel plegable de estadísticas (juegos por estado, plataforma, género y año), orden y una ficha por juego con su lista de vídeos y botones con el logo de X y WhatsApp y otro para copiar el enlace. Los filtros quedan en la URL, así que una búsqueda se puede compartir (`biblioteca.html?etiqueta=Aventura&estado=Terminado`). |
| **Clips** (`clips.html`) | Clips de Twitch con filtro por periodo (7 días, 30 días, año) y orden por más vistos o más recientes. Cada clip se ve en una ventana sin salir de la web. Arriba muestra el total de clips, las vistas acumuladas y las del clip más visto. |

Detalles que conviene conocer:

- **Enlace directo a cada juego:** `biblioteca.html#slug`, por ejemplo `#god-of-war`. Se usa en tuits, descripciones de YouTube y avisos de Discord.
- **"Lo que más juego" se calcula solo:** cuenta las etiquetas de la hoja y muestra los 4 géneros con más juegos. Cada tarjeta lleva a la biblioteca ya filtrada (`biblioteca.html?q=terror`).
- **Novedades:** muestra solo los vídeos de los últimos 7 días. Si no hay ninguno, la sección desaparece (los vídeos antiguos siguen en la hoja y en cada juego de la biblioteca).
- **Tema claro y oscuro,** con botón para cambiar y recuerdo de la elección.
- **Carátulas automáticas:** primero la imagen manual de la hoja; si no hay, la de Steam; si tampoco, la inicial del juego.

---

## Cómo funciona

```
 Hoja de Google ──(publicada como CSV)──▶ Web en GitHub Pages
        ▲
        │ rellenan las pestañas "noticias" y "clips"
        │
      n8n  ◀── YouTube (vídeos nuevos) · Twitch (clips)
        │
        └──▶ Avisos en X (vía Buffer) y Discord
```

1. **Los datos viven en una hoja de Google** con tres pestañas, publicadas en la web como CSV.
2. **La web es HTML, CSS y JavaScript sin dependencias ni paso de compilación.** Al cargar, descarga los CSV, los convierte en tarjetas y los pinta en el navegador.
3. **La automatización corre en n8n** (autoalojado en una Raspberry Pi) y mantiene al día las pestañas de noticias y clips, además de publicar los avisos.

> Google tarda unos **5 minutos** en reflejar los cambios de la hoja en el CSV publicado, así que la web puede ir ese tiempo por detrás.

### Las tres pestañas de la hoja

**`plantilla-juegos`** (la biblioteca, se edita a mano)

| Columna | Contenido |
|---|---|
| `titulo` | Nombre del juego. De él sale el enlace directo (`slug`). |
| `plataforma` | Estudio o plataforma. |
| `estado` | `Jugando`, `Siguiente`, `Biblioteca` o `Terminado`. Decide en qué bloque aparece. |
| `fecha` | Año. |
| `etiquetas` | Géneros separados por comas. Alimentan "Lo que más juego" y los filtros. |
| `portada` | Opcional: URL o ruta `img/...` con la carátula. |
| `steam` | Opcional: ID de Steam para sacar la carátula. |
| `playlist` | Lista de reproducción de YouTube del juego. |

**`noticias`** (la rellena n8n con cada vídeo nuevo): `fecha`, `titulo`, `url`, `texto`, `visible`.

**`clips`** (la rellena n8n con los clips de Twitch): `fecha`, `titulo`, `url`, `miniatura`, `vistas`, `creador`, `duracion`, `visible`.

En `noticias` y `clips`, escribir `no` en `visible` oculta esa fila de la web.

---

## Estadísticas

La web usa **GoatCounter** (sin cookies ni datos personales) para saber cuánta gente la visita, desde qué país, desde qué enlace llega y qué páginas y botones se usan más.

- **Visitas y origen:** panel de GoatCounter. Los enlaces de los avisos llevan `?ref=` (por ejemplo `?ref=x-clips`) para distinguir de dónde viene cada visita.
- **Clics en botones:** cualquier elemento con `data-gc="nombre"` se cuenta como evento `clic/nombre` (redes, juegos, géneros, clips, playlists, menú...). Lo gestiona un único escuchador en `comun.js`.
- **Excluir tus propias visitas:** abre una vez la web con `#toggle-goatcounter` en la dirección (por ejemplo `https://jotardzg.github.io/gaming/#toggle-goatcounter`) en cada navegador que uses.

---

## Automatización (n8n)

Los flujos viven fuera de este repositorio. Esto es lo que hacen:

- **Vídeos de YouTube:** cada hora comprueba si hay un vídeo nuevo (ignora los directos), lo añade a `noticias` y lo anuncia en X y Discord con el enlace a la ficha del juego.
- **Clips de Twitch:** cada día lee los clips recientes, actualiza la pestaña `clips` y encola un tuit por cada clip nuevo (máximo 3 por ejecución, solo clips de las últimas 48 horas).
- **Páginas por juego:** cada 15 minutos comprueba la hoja y, si ha cambiado, genera `juego/<juego>.html` para cada fila de la hoja y actualiza `sitemap.xml`, y lo sube a este repositorio con la API de GitHub (solo si algo ha cambiado). Esas páginas llevan su propio título, descripción e imagen, así que cada enlace compartido en X o Discord se ve con su carátula y Google puede indexarlo. **No se editan a mano:** se vuelven a escribir en cada cambio de la hoja.
- **Avisos de juegos** *(en preparación)*: detectará en la hoja un juego nuevo o un cambio de estado (empieza a jugarlo, lo termina) y lo anunciará.
- **Publicaciones a medida:** un flujo para publicar en X y Discord con hora programada.

Los tokens, claves y webhooks **solo existen dentro de n8n**. Nunca se guardan en este repositorio ni en la web.

---

## Estructura del repositorio

```
index.html · biblioteca.html · clips.html   Las tres páginas
config.js          Textos de la portada, enlaces, géneros y URL de los CSV (lo único que se edita)
comun.js           Utilidades compartidas: lectura de CSV, tarjetas, slugs, tema claro/oscuro
inicio.js          Lógica del inicio: portada, novedades, jugando ahora, géneros, directo
biblioteca.js      Filtros, orden y ficha de cada juego
clips.js           Lectura y tarjetas de clips (compartido por inicio y página de clips)
clips-pagina.js    Filtros, orden y paginación de la página de clips
tema-init.js       Aplica el tema antes de pintar y bloquea que la web se cargue dentro de otra
estilos.css        Todo el diseño
fuentes/           Tipografía Exo 2 alojada en el propio repositorio, con su licencia
img/               Carátulas manuales
juego/             Una página por juego (las genera n8n; no editar a mano)
pie.js            Pie de página común a todas las páginas (enlaces, redes, aviso de estadísticas)
pagina-juego.js · redirige-404.js · 404.html   Clics en esas páginas y redirección de las que aún no existen
robots.txt · sitemap.xml (lo genera n8n) · favicon.svg · og-image.png   Buscadores y vista previa al compartir
SECURITY.md        Política de seguridad
```

---

## Cómo se edita

- **Añadir un juego, cambiar su estado o su playlist:** se edita la hoja de Google. No hay que tocar el repositorio.
- **Cambiar la presentación, los enlaces a redes o los iconos de los géneros:** se edita `config.js`.
- **Carátula propia de un juego:** se sube la imagen a `img/` y se pone su ruta (`img/nombre.jpg`) en la columna `portada`.
- **Probar en local:** basta servir la carpeta con cualquier servidor estático, por ejemplo `python3 -m http.server`, y abrir `http://localhost:8000`.
- **Publicar:** cada cambio en la rama `main` se despliega solo con GitHub Pages.

Si una página no refleja un cambio de CSS o JS, el navegador puede tener la versión anterior en caché. Los ficheros se incluyen con una marca de versión (`?v=…`) en los HTML, que se cambia al publicar nuevas versiones.

---

## Seguridad y privacidad

GitHub Pages no permite configurar cabeceras HTTP, así que la web se protege dentro del propio código:

- **Política de contenido (CSP)** en cada página: solo se permiten scripts propios y los de Twitch, y se bloquea cualquier otro origen inesperado.
- **Protección anti-clickjacking** (`tema-init.js`): la web no se muestra dentro de otras páginas.
- **Sin formularios, cuentas ni cookies propias.**
- **Estadísticas anónimas y sin cookies** con [GoatCounter](https://www.goatcounter.com): cuenta visitas, páginas, país y origen del tráfico, sin guardar datos personales. La política de contenido solo permite su script y su servidor.
- **Tipografía alojada en el repositorio,** sin llamadas a Google Fonts.
- **Enlaces externos seguros** y los datos de la hoja se tratan siempre como texto, nunca como código.
- **Ningún secreto en el repositorio.**

Para informar de un fallo de seguridad, lee [SECURITY.md](SECURITY.md).

---

## Tecnología

HTML, CSS y JavaScript puro · GitHub Pages · Google Sheets (CSV publicado) · n8n · Twitch Helix API · YouTube Data API · Buffer · Discord.

## Licencias

El código de este repositorio se distribuye bajo la licencia **MIT** (ver `LICENSE`). La tipografía **Exo 2** se distribuye bajo la licencia SIL Open Font License (ver `fuentes/LICENSE-Exo2.txt`). Las carátulas, los nombres y las marcas de los juegos pertenecen a sus respectivos propietarios y se usan solo para identificar los juegos del canal.
