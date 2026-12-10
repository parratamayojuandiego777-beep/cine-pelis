/* ============================================================
   Cine-pelis — logica de la pagina
   ============================================================ */

"use strict";

/* ------------------------------------------------------------
   1. DATOS
   ------------------------------------------------------------ */

// Cartelera: los datos de las peliculas viven en datos.js
// (compartido con la pagina de compra)

// Mensajes que rotan en la caja de "texto informativo".
const BANNERS = [
  "bienvenido a cine-pelis: cartelera, videos y reseñas",
  "2x1 en entradas todos los martes",
  "estrenos de la semana ya en pantalla grande",
  "escribenos por whatsapp para reservar tu funcion"
];

// Reseñas de ejemplo que siempre se muestran.
const RESENAS_BASE = [
  {
    nombre: "Ana",
    estrellas: 5,
    texto: "Fui a ver Parasitos y me encantó. El ambiente es cómodo y las palomitas están ricas.",
    fecha: "12/10/2026"
  },
  {
    nombre: "Luis",
    estrellas: 4,
    texto: "Buena cartelera y precios justos. Solo le falta un poco más de variedad en snacks.",
    fecha: "05/10/2026"
  },
  {
    nombre: "Marta",
    estrellas: 5,
    texto: "Ideal para ir en familia, el equipo es muy amable y te ayuda a elegir la función.",
    fecha: "28/09/2026"
  }
];

const LS_KEY = "cinepelis_resenas";

/* ------------------------------------------------------------
   2. ESTADO
   ------------------------------------------------------------ */

let peliculaActual = PELICULAS[0];
let filtroGenero = "todos";
let consulta = "";
let resenasUsuario = cargarResenas();

/* ------------------------------------------------------------
   3. UTILIDADES
   ------------------------------------------------------------ */

const $ = (sel) => document.querySelector(sel);

function normalizar(txt) {
  return String(txt)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function slug(txt) {
  return normalizar(txt).replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function escapar(txt) {
  return String(txt).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function pintarEstrellas(n) {
  const cant = Math.max(0, Math.min(5, Math.round(n)));
  return "★".repeat(cant) + "☆".repeat(5 - cant);
}

function iniciales(titulo) {
  const palabras = titulo.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g, "").split(/\s+/).filter(Boolean);
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return (palabras[0][0] + palabras[1][0]).toUpperCase();
}

function cargarResenas() {
  try {
    const datos = localStorage.getItem(LS_KEY);
    const lista = datos ? JSON.parse(datos) : [];
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function guardarResenas() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(resenasUsuario));
  } catch {
    // sin localStorage: las resenas viven solo en memoria
  }
}

/* ------------------------------------------------------------
   4. REFERENCIAS DEL DOM
   ------------------------------------------------------------ */

const banner = $("#banner");
const player = $("#player");
const videoError = $("#video-error");
const peliTitulo = $("#peli-titulo");
const peliMeta = $("#peli-meta");
const peliSinopsis = $("#peli-sinopsis");
const grid = $("#grid");
const aviso = $("#aviso");
const contador = $("#contador");
const generosBox = $("#generos");
const buscador = $("#buscador");
const listaResenas = $("#lista-resenas");
const resenasInfo = $("#resenas-info");
const shareWa = $("#share-wa");
const shareFb = $("#share-fb");
const modal = $("#modal");
const btnInfo = $("#btn-info");
const cerrarModal = $("#cerrar-modal");

/* ------------------------------------------------------------
   5. VIDEO + FICHA + COMPARTIR
   ------------------------------------------------------------ */

function urlPagina() {
  return location.href.startsWith("http") ? location.href : "https://example.com/cine-pelis";
}

function actualizarEnlaces() {
  const texto = `Mira ${peliculaActual.titulo} (${peliculaActual.anio}) en Cine-pelis`;
  shareWa.href = `https://wa.me/?text=${encodeURIComponent(texto + " " + urlPagina())}`;
  shareFb.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(urlPagina())}`;
}

function seleccionarPelicula(pelicula, conScroll) {
  peliculaActual = pelicula;

  // video: el anuncio se reproduce solo en cuanto carga
  videoError.classList.remove("visible");
  player.pause();
  player.src = pelicula.video;
  player.poster = pelicula.portada || "";
  player.load();
  autoReproducir();

  // ficha
  peliTitulo.textContent = pelicula.titulo;
  peliMeta.textContent = `${pelicula.anio} · ${pelicula.genero} · ${pelicula.duracion} min · ★ ${pelicula.calificacion.toFixed(1)}`;
  peliSinopsis.textContent = pelicula.sinopsis;

  actualizarEnlaces();
  pintarCartelera();

  if (conScroll) {
    $("#video").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* el anuncio se reproduce solo, SIN sonido y sin barra de controles */
function autoReproducir() {
  player.muted = true;
  const r = player.play();
  if (!r || typeof r.then !== "function") return;
  r.then(
    () => { window.__playEstado = "reproduciendo"; },
    (e) => { window.__playEstado = "fallo: " + e.name; }
  );
}

player.addEventListener("error", () => videoError.classList.add("visible"));
player.addEventListener("loadeddata", () => {
  videoError.classList.remove("visible");
  if (player.paused) autoReproducir(); // reintento si el arranque fue bloqueado
});

/* si el navegador bloqueo el arranque automatico, el primer clic lo pone a andar */
function primerGesto() {
  if (player.paused && String(window.__playEstado).indexOf("fallo") === 0) {
    autoReproducir();
  }
  document.removeEventListener("pointerdown", primerGesto);
  document.removeEventListener("keydown", primerGesto);
}
document.addEventListener("pointerdown", primerGesto);
document.addEventListener("keydown", primerGesto);

/* ------------------------------------------------------------
   6. CARTELERA (grilla, busqueda y filtros)
   ------------------------------------------------------------ */

function generosUnicos() {
  const usados = new Set();
  PELICULAS.forEach((p) => usados.add(slug(p.genero)));
  return ["todos", ...usados];
}

function pintarGeneros() {
  generosBox.innerHTML = "";
  generosUnicos().forEach((gen) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (gen === filtroGenero ? " activo" : "");
    btn.dataset.gen = gen;

    // etiqueta legible con "+" al final, como en el boceto
    const original = PELICULAS.find((p) => slug(p.genero) === gen);
    btn.textContent =
      gen === "todos" ? "todas +" : (original ? original.genero : gen.replace(/-/g, " ")) + " +";

    btn.setAttribute("aria-pressed", gen === filtroGenero ? "true" : "false");
    generosBox.appendChild(btn);
  });
}

function peliculasFiltradas() {
  const q = normalizar(consulta);
  return PELICULAS.filter((p) => {
    const okGenero = filtroGenero === "todos" || slug(p.genero) === filtroGenero;
    const okTexto =
      q === "" ||
      normalizar(p.titulo).includes(q) ||
      normalizar(p.genero).includes(q) ||
      String(p.anio).includes(q);
    return okGenero && okTexto;
  });
}

function pintarCartelera() {
  const lista = peliculasFiltradas();

  // solo quitamos las tarjetas: la lista de generos vive dentro del grid
  grid.querySelectorAll(".peli").forEach((el) => el.remove());
  aviso.hidden = lista.length > 0;
  contador.textContent =
    lista.length === 0
      ? ""
      : `${lista.length} ${lista.length === 1 ? "pelicula" : "peliculas"} en pantalla`;

  lista.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "peli" + (p.id === peliculaActual.id ? " activo" : "");
    btn.dataset.id = p.id;
    btn.setAttribute(
      "aria-label",
      `Comprar boletos de ${p.titulo}, ${p.anio}, ${p.genero}`
    );

    const poster = document.createElement("span");
    poster.className = "peli-poster";
    poster.dataset.gen = slug(p.genero);

    // portada real; si no carga, queda la trama de color de fondo
    if (p.portada) {
      const foto = document.createElement("img");
      foto.className = "peli-foto";
      foto.src = p.portada;
      foto.alt = `Portada de ${p.titulo}`;
      foto.loading = "lazy";
      foto.addEventListener("error", () => foto.remove());
      poster.appendChild(foto);
    }

    // una sola linea de etiqueta: titulo a la izquierda, puntaje a la derecha
    const nombre = document.createElement("span");
    nombre.className = "peli-nombre";

    const tituloEl = document.createElement("span");
    tituloEl.className = "nombre";
    tituloEl.textContent = p.titulo;

    const puntos = document.createElement("span");
    puntos.className = "puntos";
    puntos.textContent = `★ ${p.calificacion.toFixed(1)}`;

    nombre.append(tituloEl, puntos);

    btn.append(poster, nombre);
    grid.appendChild(btn);
  });
}

generosBox.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  filtroGenero = chip.dataset.gen;
  pintarGeneros();
  pintarCartelera();
});

buscador.addEventListener("input", () => {
  consulta = buscador.value;
  pintarCartelera();
});

grid.addEventListener("click", (e) => {
  const tarjeta = e.target.closest(".peli");
  if (!tarjeta) return;
  const pelicula = PELICULAS.find((p) => p.id === tarjeta.dataset.id);
  if (!pelicula) return;

  // la compra se abre como pagina aparte (compra.html)
  try { sessionStorage.setItem("ultimaPeli", pelicula.id); } catch { /* sin storage */ }
  location.href = `compra.html?peli=${encodeURIComponent(pelicula.id)}`;
});

/* ------------------------------------------------------------
   7. BANNER INFORMATIVO
   ------------------------------------------------------------ */

function rotarBanner() {
  let i = 0;
  setInterval(() => {
    banner.classList.add("fuera");
    setTimeout(() => {
      i = (i + 1) % BANNERS.length;
      banner.textContent = BANNERS[i];
      banner.classList.remove("fuera");
    }, 350);
  }, 5000);
}

/* ------------------------------------------------------------
   8. RESEÑAS
   ------------------------------------------------------------ */

function todasLasResenas() {
  return [...resenasUsuario, ...RESENAS_BASE];
}

function pintarResenas() {
  const todas = todasLasResenas();
  listaResenas.innerHTML = "";

  todas.forEach((r) => {
    const art = document.createElement("article");
    art.className = "resena";

    const cab = document.createElement("div");
    cab.className = "resena-cab";

    const nombre = document.createElement("span");
    nombre.className = "resena-nombre";
    nombre.textContent = r.nombre;

    const stars = document.createElement("span");
    stars.className = "resena-estrellas";
    stars.textContent = pintarEstrellas(r.estrellas);
    stars.setAttribute("aria-label", `${r.estrellas} de 5 estrellas`);

    cab.append(nombre, stars);

    const texto = document.createElement("p");
    texto.className = "resena-texto";
    texto.textContent = r.texto;

    const fecha = document.createElement("span");
    fecha.className = "resena-fecha";
    fecha.textContent = r.fecha || "";

    art.append(cab, texto, fecha);

    // solo las resenas propias se pueden borrar
    if (r.propio) {
      const borrar = document.createElement("button");
      borrar.type = "button";
      borrar.className = "borrar";
      borrar.dataset.id = r.id;
      borrar.textContent = "x";
      borrar.setAttribute("aria-label", `Borrar resena de ${r.nombre}`);
      art.appendChild(borrar);
    }

    listaResenas.appendChild(art);
  });

  const total = todas.length;
  const promedio = total ? todas.reduce((a, r) => a + r.estrellas, 0) / total : 0;
  resenasInfo.textContent = `reseñas de la comunidad · promedio ${promedio.toFixed(1)} ★ de 5 · ${total} comentarios`;
}

listaResenas.addEventListener("click", (e) => {
  const btn = e.target.closest(".borrar");
  if (!btn) return;
  resenasUsuario = resenasUsuario.filter((r) => String(r.id) !== btn.dataset.id);
  guardarResenas();
  pintarResenas();
});

/* ------------------------------------------------------------
   9. MODAL DE INFORMACION
   ------------------------------------------------------------ */

function abrirModal() {
  modal.hidden = false;
  cerrarModal.focus();
}

function cerrarModalFn() {
  modal.hidden = true;
  btnInfo.focus();
}

btnInfo.addEventListener("click", abrirModal);
cerrarModal.addEventListener("click", cerrarModalFn);

modal.addEventListener("click", (e) => {
  if (e.target === modal) cerrarModalFn();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.hidden) cerrarModalFn();
});

/* ------------------------------------------------------------
   11. CHAT DE DUDAS
   ------------------------------------------------------------ */

const chatBtn = $("#chat-abrir");
const chatCaja = $("#chat");
const chatX = $("#chat-x");
const chatHilo = $("#chat-hilo");
const chatSug = $("#chat-sug");
const chatForm = $("#chat-form");
const chatInput = $("#chat-input");

const SUGERENCIAS = ["horario", "precio del boleto", "ubicación", "comida", "cómo comprar"];

function normalizar(t) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function respuestaPara(pregunta) {
  const q = normalizar(pregunta);

  if (/(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal)/.test(q)) {
    return "¡Hola! 👋 Soy el asistente de Cine-pelis. ¿Qué duda tienes? Puedo ayudarte con horarios, precios, ubicación, comida y cómo comprar.";
  }

  if (/(gracias|te lo agradezco|genial|perfecto)/.test(q)) {
    return "¡De nada! 😊 Aquí sigo si necesitas otra cosa.";
  }

  if (/(como compro|comprar|reservar|boletos|pagar|pago|tarjeta)/.test(q)) {
    return "🛒 Muy fácil: haz clic en la película que te guste de la cartelera y se abre el menú para elegir día, hora, comida y pagar. ¡Todo en 3 pasos!";
  }

  if (/(horario|abren|cierran|hasta cuando|a que hora|hora)/.test(q)) {
    return "🕐 Estamos abiertos de lunes a domingo, de 15:00 a 23:00.";
  }

  if (/(precio|cuesta|cuanto|costo|boleto|entrada)/.test(q)) {
    return `🎟️ El boleto cuesta $${PRECIO_BOLETO} por persona (puedes elegir hasta 10 en una compra).`;
  }

  if (/(donde|ubicacion|direccion|llegar|mapa|maps)/.test(q)) {
    return "📍 Estamos en Av. Principal 123, Ciudad. En el botón «+información» del pie de página está el enlace a Google Maps.";
  }

  if (/(comida|snack|comer|palomitas|bebida|refresco|combo|nachos)/.test(q)) {
    const lista = COMIDAS.map((c) => `${c.nombre} $${c.precio}`).join(" · ");
    return `🍿 Nuestra comida: ${lista}. Se elige en el paso 2 de la compra.`;
  }

  if (/(pelicula|peliculas|cartelera|estreno)/.test(q)) {
    return `🎬 Hay ${PELICULAS.length} películas en cartelera. Haz clic en cualquier póster para ver su tráiler y comprar.`;
  }

  if (/(video|trailer|clip|sonido)/.test(q)) {
    return "🔊 El video de la función está en la sección de video: se reproduce solo, en bucle y sin sonido, como un anuncio de cine.";
  }

  if (/(resena|opinion|comentario)/.test(q)) {
    return "💬 Las reseñas de la comunidad están más abajo, con promedio y estrellas. Las tuyas se borran con el botón rojo de la esquina.";
  }

  if (/(wifi|baño|baño|estacionamiento|cajero)/.test(q)) {
    return "Esa duda no la tengo anotada todavía 🤔. Escríbenos por WhatsApp (botón «watsapp» arriba) y te respondemos.";
  }

  return "🤔 No tengo esa respuesta todavía. Prueba con: horario, precio, ubicación, comida o cómo comprar. También puedes escribirnos por WhatsApp (botón «watsapp» arriba).";
}

function chatMsg(texto, mio) {
  const p = document.createElement("p");
  p.className = "chat-msg" + (mio ? " yo" : "");
  p.textContent = texto;
  chatHilo.appendChild(p);
  chatHilo.scrollTop = chatHilo.scrollHeight;
}

function chatResponder(pregunta) {
  window.setTimeout(() => chatMsg(respuestaPara(pregunta), false), 450);
}

function chatAbrirFn() {
  const vacio = chatHilo.children.length === 0;
  chatCaja.hidden = false;
  chatBtn.setAttribute("aria-expanded", "true");

  if (vacio) {
    chatMsg("¡Hola! 👋 Soy el asistente de Cine-pelis. Escribe tu duda o elige una sugerencia:", false);
    chatSug.innerHTML = "";
    SUGERENCIAS.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chat-chip";
      b.textContent = s;
      chatSug.appendChild(b);
    });
  }

  chatInput.focus();
}

function chatCerrarFn() {
  chatCaja.hidden = true;
  chatBtn.setAttribute("aria-expanded", "false");
  chatBtn.focus();
}

chatBtn.addEventListener("click", () => {
  if (chatCaja.hidden) chatAbrirFn();
  else chatCerrarFn();
});

chatX.addEventListener("click", chatCerrarFn);

chatCaja.addEventListener("click", (e) => {
  if (e.target === chatCaja) chatCerrarFn();
});

chatSug.addEventListener("click", (e) => {
  const chip = e.target.closest(".chat-chip");
  if (!chip) return;
  chatMsg(chip.textContent, true);
  chatResponder(chip.textContent);
});

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = chatInput.value.trim();
  if (!texto) return;
  chatMsg(texto, true);
  chatInput.value = "";
  chatResponder(texto);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !chatCaja.hidden) chatCerrarFn();
});

/* ------------------------------------------------------------
   12. INICIO
   ------------------------------------------------------------ */

function iniciar() {
  pintarGeneros();
  pintarCartelera();
  pintarResenas();

  // recuerda la ultima pelicula vista (para cuando vuelves de la compra)
  let guardada = null;
  try { guardada = sessionStorage.getItem("ultimaPeli"); } catch { /* sin storage */ }
  const peli = PELICULAS.find((p) => p.id === guardada) || PELICULAS[0];

  seleccionarPelicula(peli, false);
  rotarBanner();
}

iniciar();
