console.log("A la Batalla");

const fechaHoy = document.getElementById("fecha-hoy");

fechaHoy.textContent = new Date().toLocaleDateString("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const CLAVE_MISIONES = "toru_misiones_v1";
let misiones = [];

// Lógica pura: no toca el HTML (útil para probar en consola)
function calcularPuntosMision(completadas, regla) {
  if (regla.cadaSubtareas <= 0) {
    return 0;
  }
  return Math.floor(completadas / regla.cadaSubtareas) * regla.puntos;
}

window.calcularPuntosMision = calcularPuntosMision;

function guardarMisiones() {
  localStorage.setItem(CLAVE_MISIONES, JSON.stringify(misiones));
}

function cargarMisiones() {
  const texto = localStorage.getItem(CLAVE_MISIONES);
  if (!texto) {
    return;
  }

  try {
    const datos = JSON.parse(texto);
    if (Array.isArray(datos)) {
      misiones = datos;
    }
  } catch (error) {
    // Datos dañados: se ignora el guardado y se empieza vacío
    console.log("No se pudo leer las misiones guardadas; se empieza vacío.");
  }
}

const puntosTotales = document.getElementById("puntos-totales");
const btnNuevaMision = document.getElementById("btn-nueva-mision");
const formMision = document.getElementById("form-mision");
const formError = document.getElementById("form-error");
const listaMisiones = document.getElementById("lista-misiones");

const inputNombre = document.getElementById("nombre-mision");
const inputRepeticionCada = document.getElementById("repeticion-cada");
const selectRepeticionUnidad = document.getElementById("repeticion-unidad");
const inputPuntosX = document.getElementById("puntos-x");
const inputSubtareasY = document.getElementById("subtareas-y");
const inputFechaLimite = document.getElementById("fecha-limite");

function esEnteroPositivo(valor) {
  return Number.isInteger(valor) && valor > 0;
}

function crearIdUnico() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return String(Date.now());
}

function textoUnidad(unidad) {
  if (unidad === "dias") {
    return "días";
  }
  return "horas";
}

function actualizarPuntosTotales() {
  let total = 0;
  for (const mision of misiones) {
    const completadas = mision.subtareas.filter((subtarea) => subtarea.completada).length;
    total += calcularPuntosMision(completadas, mision.reglaPuntos);
  }
  puntosTotales.textContent = String(total);
}

function renderizarMisiones() {
  listaMisiones.innerHTML = "";

  misiones.forEach((mision) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "mision";

    const titulo = document.createElement("h2");
    titulo.className = "mision__titulo";
    titulo.textContent = mision.nombre;

    const metaRepeticion = document.createElement("p");
    metaRepeticion.className = "mision__meta";
    metaRepeticion.textContent = `Cada ${mision.repeticion.cada} ${textoUnidad(mision.repeticion.unidad)}`;

    const metaPuntos = document.createElement("p");
    metaPuntos.className = "mision__meta";
    metaPuntos.textContent = `${mision.reglaPuntos.puntos} pts cada ${mision.reglaPuntos.cadaSubtareas} sub-tareas`;

    const metaFecha = document.createElement("p");
    metaFecha.className = "mision__meta";
    if (mision.fechaLimite) {
      metaFecha.textContent = `Fecha límite: ${mision.fechaLimite}`;
    } else {
      metaFecha.textContent = "Sin fecha límite";
    }

    tarjeta.append(titulo, metaRepeticion, metaPuntos, metaFecha);
    listaMisiones.appendChild(tarjeta);
  });

  actualizarPuntosTotales();
}

formMision.hidden = true;

btnNuevaMision.addEventListener("click", () => {
  formMision.hidden = !formMision.hidden;
  formError.textContent = "";
});

formMision.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";

  const nombre = inputNombre.value.trim();
  const cada = Number(inputRepeticionCada.value);
  const unidad = selectRepeticionUnidad.value;
  const puntos = Number(inputPuntosX.value);
  const cadaSubtareas = Number(inputSubtareasY.value);
  const fechaLimiteTexto = inputFechaLimite.value.trim();

  if (nombre === "") {
    formError.textContent = "Escribe un nombre para la misión.";
  } else if (!esEnteroPositivo(cada)) {
    formError.textContent = "La repetición debe ser un número entero mayor que 0.";
  } else if (unidad !== "dias" && unidad !== "horas") {
    formError.textContent = 'La unidad debe ser "dias" o "horas".';
  } else if (!esEnteroPositivo(puntos)) {
    formError.textContent = "Los puntos deben ser un número entero mayor que 0.";
  } else if (!esEnteroPositivo(cadaSubtareas)) {
    formError.textContent = "Las sub-tareas de la regla deben ser un número entero mayor que 0.";
  } else {
    const misionNueva = {
      id: crearIdUnico(),
      nombre,
      repeticion: { cada, unidad },
      reglaPuntos: { puntos, cadaSubtareas },
      fechaLimite: fechaLimiteTexto === "" ? null : fechaLimiteTexto,
      subtareas: [],
    };

    misiones.push(misionNueva);
    guardarMisiones();
    formMision.reset();
    formError.textContent = "";
    formMision.hidden = true;
    renderizarMisiones();
  }
});

cargarMisiones();
renderizarMisiones();
