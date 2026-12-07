/* ============================================================
   Cine-pelis — pagina de compra (dia -> hora -> comida -> pago)
   ============================================================ */

"use strict";

const $ = (sel) => document.querySelector(sel);

/* ------------------------------------------------------------
   1. PELICULA (llega por ?peli=id)
   ------------------------------------------------------------ */

const params = new URLSearchParams(location.search);
const pelicula = PELICULAS.find((p) => p.id === params.get("peli")) || PELICULAS[0];

$("#compra-peli").textContent = `${pelicula.titulo} (${pelicula.anio})`;
$("#compra-meta").textContent =
  `${pelicula.genero} · ${pelicula.duracion} min · ★ ${pelicula.calificacion.toFixed(1)} · boleto $${PRECIO_BOLETO}`;

const compraFoto = $("#compra-foto");
if (pelicula.portada) {
  compraFoto.src = pelicula.portada;
  compraFoto.alt = `Portada de ${pelicula.titulo}`;
  compraFoto.hidden = false;
  compraFoto.addEventListener("error", () => { compraFoto.hidden = true; });
}

/* ------------------------------------------------------------
   2. REFERENCIAS Y ESTADO
   ------------------------------------------------------------ */

const compraMsg = $("#compra-msg");
const diasBox = $("#dias");
const horasBox = $("#horas");
const comidaBox = $("#comida");
const boletosCant = $("#boletos-cantidad");
const resumenBox = $("#resumen");
const ticketBox = $("#ticket");
const pasosBox = $("#pasos");
const pasos = [...document.querySelectorAll("#pasos .paso")];
const paso1 = $("#paso-1");
const paso2 = $("#paso-2");
const paso3 = $("#paso-3");
const pasoOk = $("#paso-ok");
const btnAtras = $("#compra-atras");
const btnSiguiente = $("#compra-siguiente");
const btnPagar = $("#compra-pagar");
const btnCerrar = $("#compra-cerrar");
const formPago = $("#form-pago");
const pTitular = $("#p-titular");
const pNumero = $("#p-numero");
const pVence = $("#p-vence");
const pCvv = $("#p-cvv");
const pMsg = $("#p-msg");

let diaElegido = null;
let horaElegida = null;
let boletos = 1;
let comidaElegida = [];
let pasoActual = 1;

/* ------------------------------------------------------------
   3. DIAS, HORAS Y COMIDA
   ------------------------------------------------------------ */

/* los proximos 7 dias, empezando por hoy */
function proximosDias() {
  const nombres = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const meses = ["ene", "feb", "mar", "abr", "may", "jun",
                 "jul", "ago", "sep", "oct", "nov", "dic"];
  const hoy = new Date();
  const lista = [];
  for (let i = 0; i < 7; i++) {
    const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
    lista.push({
      id: `${f.getFullYear()}-${f.getMonth()}-${f.getDate()}`,
      etiqueta: i === 0 ? "hoy" : i === 1 ? "mañana"
                                   : `${nombres[f.getDay()]} ${f.getDate()}`,
      fechaLarga: `${nombres[f.getDay()]} ${f.getDate()} ${meses[f.getMonth()]}`
    });
  }
  return lista;
}

function pintarCompra() {
  // dias
  diasBox.innerHTML = "";
  proximosDias().forEach((d) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip-compra";
    b.dataset.dia = d.id;
    b.textContent = d.etiqueta;
    b.title = d.fechaLarga;
    b.setAttribute("aria-pressed", "false");
    diasBox.appendChild(b);
  });

  // horas
  horasBox.innerHTML = "";
  HORAS.forEach((h) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip-compra";
    b.dataset.hora = h;
    b.textContent = h;
    b.setAttribute("aria-pressed", "false");
    horasBox.appendChild(b);
  });

  // comida
  comidaBox.innerHTML = "";
  COMIDAS.forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "comida-item";
    b.dataset.comida = c.id;
    b.setAttribute("aria-pressed", "false");

    const marca = document.createElement("span");
    marca.className = "marca";
    marca.setAttribute("aria-hidden", "true");

    const nombre = document.createElement("span");
    nombre.textContent = c.nombre;

    const precio = document.createElement("span");
    precio.className = "precio";
    precio.textContent = `$${c.precio}`;

    b.append(marca, nombre, precio);
    comidaBox.appendChild(b);
  });
}

function mostrarCompraMsg(texto, tipo) {
  compraMsg.textContent = texto;
  compraMsg.className = "msg" + (tipo ? " " + tipo : "");
}

function limpiarCompraMsg() {
  compraMsg.textContent = "";
  compraMsg.className = "msg";
}

function marcarUno(box, objetivo) {
  box.querySelectorAll(".on").forEach((x) => {
    x.classList.remove("on");
    x.setAttribute("aria-pressed", "false");
  });
  objetivo.classList.add("on");
  objetivo.setAttribute("aria-pressed", "true");
  limpiarCompraMsg();
}

diasBox.addEventListener("click", (e) => {
  const b = e.target.closest(".chip-compra");
  if (!b) return;
  marcarUno(diasBox, b);
  diaElegido = b.dataset.dia;
});

horasBox.addEventListener("click", (e) => {
  const b = e.target.closest(".chip-compra");
  if (!b) return;
  marcarUno(horasBox, b);
  horaElegida = b.dataset.hora;
});

comidaBox.addEventListener("click", (e) => {
  const b = e.target.closest(".comida-item");
  if (!b) return;
  const id = b.dataset.comida;
  const i = comidaElegida.indexOf(id);
  if (i >= 0) {
    comidaElegida.splice(i, 1);
    b.classList.remove("on");
    b.setAttribute("aria-pressed", "false");
  } else {
    comidaElegida.push(id);
    b.classList.add("on");
    b.setAttribute("aria-pressed", "true");
  }
});

$("#boletos-mas").addEventListener("click", () => {
  if (boletos < 10) {
    boletos++;
    boletosCant.textContent = String(boletos);
  }
});

$("#boletos-menos").addEventListener("click", () => {
  if (boletos > 1) {
    boletos--;
    boletosCant.textContent = String(boletos);
  }
});

/* ------------------------------------------------------------
   4. TOTALES Y PASOS
   ------------------------------------------------------------ */

function totalCompra() {
  let total = boletos * PRECIO_BOLETO;
  COMIDAS.forEach((c) => {
    if (comidaElegida.includes(c.id)) total += c.precio;
  });
  return total;
}

function comidaTexto() {
  const elegidas = COMIDAS.filter((c) => comidaElegida.includes(c.id));
  return elegidas.length
    ? elegidas.map((c) => c.nombre).join(", ")
    : "sin comida";
}

function pintarResumen() {
  const dia = proximosDias().find((d) => d.id === diaElegido);
  const filas = [
    ["pelicula", pelicula.titulo],
    ["sesion", `${dia ? dia.etiqueta : "?"} · ${horaElegida || "?"}`],
    ["boletos", `${boletos} × $${PRECIO_BOLETO} = $${boletos * PRECIO_BOLETO}`],
    ["comida", comidaTexto()],
    ["total", `$${totalCompra()}`]
  ];

  resumenBox.innerHTML = "";
  filas.forEach(([rotulo, valor], i) => {
    const fila = document.createElement("div");
    fila.className = "resumen-fila" + (i === filas.length - 1 ? " resumen-total" : "");
    const k = document.createElement("span");
    k.textContent = rotulo;
    const v = document.createElement("span");
    v.textContent = valor;
    fila.append(k, v);
    resumenBox.appendChild(fila);
  });

  btnPagar.textContent = `pagar $${totalCompra()}`;
}

function irPaso(n) {
  pasoActual = n;
  paso1.hidden = n !== 1;
  paso2.hidden = n !== 2;
  paso3.hidden = n !== 3;
  pasoOk.hidden = n !== "ok";
  pasosBox.hidden = n === "ok";

  pasos.forEach((li) => {
    const num = Number(li.dataset.paso);
    li.classList.toggle("on", num === n);
    li.classList.toggle("hecho", n === "ok" || num < n);
  });

  btnAtras.hidden = !(n === 2 || n === 3);
  btnSiguiente.hidden = !(n === 1 || n === 2);
  btnPagar.hidden = n !== 3;
  btnCerrar.hidden = n !== "ok";

  limpiarCompraMsg();

  if (n === 3) {
    pintarResumen();
    pMsg.textContent = "";
    pMsg.className = "msg";
  }
}

btnSiguiente.addEventListener("click", () => {
  if (pasoActual === 1) {
    if (!diaElegido || !horaElegida) {
      mostrarCompraMsg("elige el dia y la hora para continuar", "error");
      return;
    }
    irPaso(2);
  } else if (pasoActual === 2) {
    irPaso(3);
  }
});

btnAtras.addEventListener("click", () => {
  irPaso(pasoActual === 3 ? 2 : 1);
});

/* ------------------------------------------------------------
   5. PAGO
   ------------------------------------------------------------ */

/* formato de la tarjeta */
pNumero.addEventListener("input", () => {
  const digitos = pNumero.value.replace(/\D/g, "").slice(0, 16);
  pNumero.value = digitos.replace(/(\d{4})(?=\d)/g, "$1 ");
});

pVence.addEventListener("input", () => {
  const d = pVence.value.replace(/\D/g, "").slice(0, 4);
  pVence.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
});

pCvv.addEventListener("input", () => {
  pCvv.value = pCvv.value.replace(/\D/g, "").slice(0, 3);
});

function validarPago() {
  const errores = [];
  if (pTitular.value.trim().length < 3) {
    errores.push("escribe el nombre de la tarjeta");
  }
  if (pNumero.value.replace(/\s/g, "").length !== 16) {
    errores.push("el numero debe tener 16 digitos");
  }
  const mm = Number(pVence.value.slice(0, 2));
  if (!/^\d{2}\/\d{2}$/.test(pVence.value) || mm < 1 || mm > 12) {
    errores.push("vencimiento invalido, usa MM/AA");
  }
  if (pCvv.value.length !== 3) {
    errores.push("cvv de 3 digitos");
  }
  return errores;
}

btnPagar.addEventListener("click", () => {
  const errores = validarPago();
  if (errores.length) {
    pMsg.textContent = errores[0];
    pMsg.className = "msg error";
    return;
  }
  pintarTicket();
  irPaso("ok");
});

formPago.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    btnPagar.click();
  }
});

function pintarTicket() {
  const dia = proximosDias().find((d) => d.id === diaElegido);
  const filas = [
    ["pelicula", pelicula.titulo],
    ["funcion", `${dia ? dia.etiqueta : "?"} · ${horaElegida}`],
    ["boletos", String(boletos)],
    ["comida", comidaTexto()],
    ["pagado", `$${totalCompra()}`]
  ];

  ticketBox.innerHTML = "";
  const titulo = document.createElement("p");
  titulo.className = "ticket-titulo";
  titulo.textContent = "tu boleto";
  ticketBox.appendChild(titulo);

  filas.forEach(([rotulo, valor], i) => {
    const fila = document.createElement("div");
    fila.className = "resumen-fila" + (i === filas.length - 1 ? " resumen-total" : "");
    const k = document.createElement("span");
    k.textContent = rotulo;
    const v = document.createElement("span");
    v.textContent = valor;
    fila.append(k, v);
    ticketBox.appendChild(fila);
  });
}

/* al terminar, se vuelve a la cartelera */
btnCerrar.addEventListener("click", () => {
  location.href = "index.html";
});

/* ------------------------------------------------------------
   6. INICIO
   ------------------------------------------------------------ */

pintarCompra();
irPaso(1);
