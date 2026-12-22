/* ============================================================
   1) ARRANQUE
   Confirma en la consola que el archivo JS se ejecutó.
   ============================================================ */
console.log("A la Batalla");

/* ============================================================
   2) FECHA DE HOY
   Busca el párrafo #fecha-hoy y escribe la fecha local en español.
   Se usa la fecha local (no UTC) para no mostrar el día equivocado.
   ============================================================ */
const fechaHoy = document.getElementById("fecha-hoy");

fechaHoy.textContent = new Date().toLocaleDateString("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/* ============================================================
   3) DATOS EN MEMORIA
   CLAVE_MISIONES: nombre con el que se guarda en localStorage.
   misiones: arreglo con todas las misiones de la sesión.
   ============================================================ */
const CLAVE_MISIONES = "toru_misiones_v1";
let misiones = [];

/* ============================================================
   4) PUNTOS (lógica pura)
   No toca el HTML. Recibe cuántas sub-tareas hay hechas y la regla.
   Math.floor evita dar puntos a medias: 3 hechas con regla "cada 2"
   solo cuenta 1 grupo completo → 10 pts si la regla es 10 cada 2.
   window.calcularPuntosMision deja probarla desde la consola.
   ============================================================ */
function calcularPuntosMision(completadas, regla) {
  if (regla.cadaSubtareas <= 0) {
    return 0;
  }
  return Math.floor(completadas / regla.cadaSubtareas) * regla.puntos;
}

window.calcularPuntosMision = calcularPuntosMision;

/* ============================================================
   5) GUARDAR Y CARGAR (localStorage)
   localStorage solo guarda texto, por eso:
   - al guardar: JSON.stringify convierte el arreglo en texto
   - al cargar: JSON.parse lo vuelve a arreglo
   try/catch evita romper la app si el texto guardado está dañado.
   Array.isArray comprueba que lo leído sí sea una lista.
   ============================================================ */
function guardarMisiones() {
  localStorage.setItem(CLAVE_MISIONES, JSON.stringify(misiones));
}

function cargarMisiones() {
  const texto = localStorage.getItem(CLAVE_MISIONES);
  if (!texto) {
    return; // No hay nada guardado todavía
  }

  try {
    const datos = JSON.parse(texto);
    if (Array.isArray(datos)) {
      misiones = datos;
    }
  } catch (error) {
    console.log("No se pudo leer las misiones guardadas; se empieza vacío.");
  }
}

/* ============================================================
   6) ELEMENTOS DEL HTML
   Guardamos referencias con getElementById para no buscarlas
   una y otra vez cada vez que el usuario hace clic.
   ============================================================ */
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

/* ============================================================
   7) AYUDAS PEQUEÑAS
   Funciones cortas que se reutilizan en varios sitios.
   ============================================================ */

// true solo si el valor es 1, 2, 3... (no 0, no decimales, no texto)
function esEnteroPositivo(valor) {
  return Number.isInteger(valor) && valor > 0;
}

// ID distinto para cada misión o sub-tarea. Date.now es el plan B.
function crearIdUnico() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return String(Date.now());
}

// En el formulario la opción vale "dias"; en pantalla se ve "días"
function textoUnidad(unidad) {
  if (unidad === "dias") {
    return "días";
  }
  return "horas";
}

// Si una misión vieja no trae subtareas, devolvemos una lista vacía
function subtareasDe(mision) {
  return Array.isArray(mision.subtareas) ? mision.subtareas : [];
}

// Cuenta cuántas sub-tareas de esa misión están marcadas
function contarCompletadas(mision) {
  return subtareasDe(mision).filter((subtarea) => subtarea.completada).length;
}

/* ============================================================
   8) PUNTOS EN PANTALLA
   Suma los puntos de cada misión y los escribe en #puntos-totales.
   ============================================================ */
function actualizarPuntosTotales() {
  let total = 0;
  for (const mision of misiones) {
    total += calcularPuntosMision(contarCompletadas(mision), mision.reglaPuntos);
  }
  puntosTotales.textContent = String(total);
}

/* ============================================================
   9) DIBUJAR PIEZAS DE UNA TARJETA
   document.createElement crea nodos HTML desde JS, porque las
   tarjetas no están escritas de antemano: nacen al crear misiones.
   ============================================================ */

// Barra visual + texto tipo "2 / 3"
function crearBarraProgreso(mision) {
  const total = subtareasDe(mision).length;
  const hechas = contarCompletadas(mision);
  const porcentaje = total === 0 ? 0 : (hechas / total) * 100;

  const progreso = document.createElement("div");
  progreso.className = "progreso";

  const pista = document.createElement("div");
  pista.className = "progreso__pista";

  const relleno = document.createElement("div");
  relleno.className = "progreso__relleno";
  relleno.style.width = `${porcentaje}%`; // el CSS ya pinta esta barra

  const texto = document.createElement("p");
  texto.className = "progreso__texto";
  texto.textContent = `${hechas} / ${total}`;

  pista.appendChild(relleno);
  progreso.append(pista, texto);
  return progreso;
}

// Lista de sub-tareas: casilla, texto y fecha si existe
function crearListaSubtareas(mision) {
  const lista = document.createElement("ul");
  lista.className = "subtareas";

  subtareasDe(mision).forEach((subtarea) => {
    const item = document.createElement("li");
    item.className = "subtarea";

    const casilla = document.createElement("input");
    casilla.type = "checkbox";
    casilla.id = `subtarea-${subtarea.id}`;
    casilla.checked = Boolean(subtarea.completada);

    const etiqueta = document.createElement("label");
    etiqueta.htmlFor = casilla.id; // al pulsar el texto, también marca la casilla
    etiqueta.textContent = subtarea.texto;

    item.append(casilla, etiqueta);

    if (subtarea.fechaLimite) {
      const fecha = document.createElement("span");
      fecha.className = "subtarea__fecha";
      fecha.textContent = subtarea.fechaLimite;
      item.appendChild(fecha);
    }

    // change se dispara al marcar o desmarcar
    casilla.addEventListener("change", () => {
      marcarSubtarea(mision.id, subtarea.id, casilla.checked);
    });

    lista.appendChild(item);
  });

  return lista;
}

// Mini formulario dentro de la tarjeta para crear una sub-tarea
function crearFormSubtarea(mision) {
  const form = document.createElement("form");
  form.className = "form-subtarea";
  form.noValidate = true; // la validación la hace nuestro JS, no el navegador

  const inputTexto = document.createElement("input");
  inputTexto.type = "text";
  inputTexto.placeholder = "Nueva sub-tarea";
  inputTexto.autocomplete = "off";

  const inputFecha = document.createElement("input");
  inputFecha.type = "date";

  const boton = document.createElement("button");
  boton.type = "submit";
  boton.className = "btn btn--agregar";
  boton.textContent = "+ Agregar";

  const error = document.createElement("p");
  error.className = "form-error";

  form.append(inputTexto, inputFecha, boton, error);

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // evita que el navegador recargue la página
    error.textContent = "";

    const texto = inputTexto.value.trim();
    if (texto === "") {
      error.textContent = "Escribe el nombre de la sub-tarea.";
      return;
    }

    const fecha = inputFecha.value.trim();
    agregarSubtarea(mision.id, texto, fecha === "" ? null : fecha);
  });

  return form;
}

/* ============================================================
   10) CAMBIAR DATOS DE SUB-TAREAS
   find() busca por id: no depende de la posición en la lista.
   ============================================================ */

function agregarSubtarea(misionId, texto, fechaLimite) {
  const mision = misiones.find((item) => item.id === misionId);
  if (!mision) {
    return;
  }

  if (!Array.isArray(mision.subtareas)) {
    mision.subtareas = [];
  }

  mision.subtareas.push({
    id: crearIdUnico(),
    texto,
    fechaLimite,
    completada: false,
  });

  guardarMisiones();
  renderizarMisiones();
}

function marcarSubtarea(misionId, subtareaId, completada) {
  const mision = misiones.find((item) => item.id === misionId);
  if (!mision) {
    return;
  }

  const subtarea = subtareasDe(mision).find((item) => item.id === subtareaId);
  if (!subtarea) {
    return;
  }

  subtarea.completada = completada;
  guardarMisiones();
  // Al volver a dibujar se actualizan barra, casillas y puntos
  renderizarMisiones();
}

/* ============================================================
   11) DIBUJAR TODAS LAS MISIONES
   Borra la lista y la vuelve a armar desde el arreglo misiones.
   Así la pantalla siempre coincide con los datos.
   ============================================================ */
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

    tarjeta.append(
      titulo,
      metaRepeticion,
      metaPuntos,
      metaFecha,
      crearBarraProgreso(mision),
      crearListaSubtareas(mision),
      crearFormSubtarea(mision)
    );
    listaMisiones.appendChild(tarjeta);
  });

  actualizarPuntosTotales();
}

/* ============================================================
   12) EVENTOS DE LA PÁGINA
   Se ejecutan cuando el usuario hace clic o envía un formulario.
   ============================================================ */

formMision.hidden = true; // el formulario empieza cerrado

btnNuevaMision.addEventListener("click", () => {
  formMision.hidden = !formMision.hidden; // abre si estaba cerrado, y al revés
  formError.textContent = "";
});

formMision.addEventListener("submit", (event) => {
  event.preventDefault(); // sin esto, el navegador recargaría la página
  formError.textContent = "";

  const nombre = inputNombre.value.trim();
  const cada = Number(inputRepeticionCada.value);
  const unidad = selectRepeticionUnidad.value;
  const puntos = Number(inputPuntosX.value);
  const cadaSubtareas = Number(inputSubtareasY.value);
  const fechaLimiteTexto = inputFechaLimite.value.trim();

  // Validación: si algo falla, se muestra el aviso y NO se crea la misión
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

/* ============================================================
   13) PRIMERA CARGA
   Primero se leen los datos guardados; después se pinta la lista.
   ============================================================ */
cargarMisiones();
renderizarMisiones();
