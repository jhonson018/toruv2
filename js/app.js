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
   CLAVE_MISIONES: lista de misiones en localStorage.
   CLAVE_PUNTOS: puntos conservados al borrar misiones o sub-tareas.
   misionEditandoId: null si el formulario crea; si no, edita esa misión.
   ============================================================ */
const CLAVE_MISIONES = "toru_misiones_v1";
const CLAVE_PUNTOS = "toru_puntos_conservados_v1";
let misiones = [];
let puntosConservados = 0;
let misionEditandoId = null;
let subtareaEditandoId = null;

/* ============================================================
   4) LÓGICA PURA
   calcularPuntosMision, estaVencida, procesarRepeticionMision
   y el resto de cuentas viven en js/logica.js.
   ============================================================ */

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
  localStorage.setItem(CLAVE_PUNTOS, String(puntosConservados));
}

function cargarMisiones() {
  const texto = localStorage.getItem(CLAVE_MISIONES);
  if (texto) {
    try {
      const datos = JSON.parse(texto);
      if (Array.isArray(datos)) {
        misiones = datos;
      }
    } catch (error) {
      console.log("No se pudo leer las misiones guardadas; se empieza vacío.");
    }
  }

  const puntosGuardados = Number(localStorage.getItem(CLAVE_PUNTOS));
  if (Number.isFinite(puntosGuardados) && puntosGuardados > 0) {
    puntosConservados = puntosGuardados;
  }
}

/* ============================================================
   6) ELEMENTOS DEL HTML
   Guardamos referencias para no buscarlas una y otra vez.
   En la edición también usamos querySelector, como pide la fase.
   ============================================================ */
const puntosTotales = document.getElementById("puntos-totales");
const btnNuevaMision = document.getElementById("btn-nueva-mision");
const formMision = document.getElementById("form-mision");
const formError = document.getElementById("form-error");
const listaMisiones = document.getElementById("lista-misiones");
const formTitulo = document.getElementById("form-mision-titulo");
const btnGuardarMision = document.getElementById("btn-guardar-mision");
const btnCancelarEdicion = document.getElementById("btn-cancelar-edicion");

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

/* ============================================================
   8) PUNTOS EN PANTALLA
   Suma puntos conservados + puntos de cada misión.
   ============================================================ */
function actualizarPuntosTotales() {
  puntosTotales.textContent = String(puntosTotalesJugador(misiones, puntosConservados));
}

/* ============================================================
   9) DIBUJAR PIEZAS DE UNA TARJETA
   document.createElement crea nodos HTML desde JS, porque las
   tarjetas no están escritas de antemano: nacen al crear misiones.
   ============================================================ */

// Marca visible: el color rojo no basta; también va el texto "⚠ Vencida"
function crearMarcaVencida() {
  const marca = document.createElement("span");
  marca.className = "marca-vencida";
  marca.textContent = "⚠ Vencida";
  return marca;
}

// Barra nativa <progress> + texto tipo "2 / 3"
function crearBarraProgreso(mision) {
  const total = subtareasDe(mision).length;
  const hechas = contarCompletadasMision(mision);

  const progreso = document.createElement("div");
  progreso.className = "progreso";

  const barra = document.createElement("progress");
  barra.className = "progreso__barra";
  barra.max = total === 0 ? 1 : total; // max 0 deja la barra sin sentido
  barra.value = hechas;
  barra.setAttribute("aria-label", `Progreso ${hechas} de ${total}`);

  const texto = document.createElement("p");
  texto.className = "progreso__texto";
  texto.textContent = `${hechas} / ${total}`;

  progreso.append(barra, texto);
  return progreso;
}

// Formulario pequeño para cambiar texto y fecha de una sub-tarea
function crearFormEditarSubtarea(mision, subtarea) {
  const form = document.createElement("form");
  form.className = "form-editar-subtarea";
  form.noValidate = true;

  const idTexto = `editar-texto-${subtarea.id}`;
  const idFecha = `editar-fecha-${subtarea.id}`;

  const labelTexto = document.createElement("label");
  labelTexto.htmlFor = idTexto;
  labelTexto.textContent = "Texto de la sub-tarea";

  const inputTexto = document.createElement("input");
  inputTexto.type = "text";
  inputTexto.id = idTexto;
  inputTexto.value = subtarea.texto;
  inputTexto.autocomplete = "off";

  const labelFecha = document.createElement("label");
  labelFecha.htmlFor = idFecha;
  labelFecha.textContent = "Fecha límite (opcional)";

  const inputFecha = document.createElement("input");
  inputFecha.type = "date";
  inputFecha.id = idFecha;
  inputFecha.value = subtarea.fechaLimite || "";

  const boton = document.createElement("button");
  boton.type = "submit";
  boton.className = "btn btn--agregar";
  boton.textContent = "Guardar";

  const error = document.createElement("p");
  error.className = "form-error";

  form.append(labelTexto, inputTexto, labelFecha, inputFecha, boton, error);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.textContent = "";

    const texto = inputTexto.value.trim();
    if (texto === "") {
      error.textContent = "Escribe el nombre de la sub-tarea.";
      return;
    }

    const fecha = inputFecha.value.trim();
    editarSubtarea(mision.id, subtarea.id, texto, fecha === "" ? null : fecha);
  });

  return form;
}

// Una fila de sub-tarea: casilla, texto, fecha, editar y borrar
function crearItemSubtarea(mision, subtarea) {
  const item = document.createElement("li");
  item.className = "subtarea";

  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.id = `subtarea-${subtarea.id}`;
  casilla.checked = Boolean(subtarea.completada);

  const etiqueta = document.createElement("label");
  etiqueta.htmlFor = casilla.id;
  etiqueta.textContent = subtarea.texto;

  item.append(casilla, etiqueta);

  if (subtarea.fechaLimite) {
    const fecha = document.createElement("span");
    fecha.className = "subtarea__fecha";
    fecha.textContent = subtarea.fechaLimite;
    item.appendChild(fecha);
  }

  if (!subtarea.completada && estaVencida(subtarea.fechaLimite)) {
    item.classList.add("subtarea--vencida");
    item.appendChild(crearMarcaVencida());
  }

  const acciones = document.createElement("div");
  acciones.className = "subtarea__acciones";

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.className = "btn btn--chico";
  btnEditar.textContent = "Editar";
  btnEditar.addEventListener("click", () => {
    subtareaEditandoId = subtarea.id;
    renderizarMisiones();
  });

  const btnBorrar = document.createElement("button");
  btnBorrar.type = "button";
  btnBorrar.className = "btn btn--chico btn--borrar";
  btnBorrar.textContent = "Borrar";
  btnBorrar.addEventListener("click", () => {
    borrarSubtarea(mision.id, subtarea.id);
  });

  acciones.append(btnEditar, btnBorrar);
  item.appendChild(acciones);

  if (subtareaEditandoId === subtarea.id) {
    item.appendChild(crearFormEditarSubtarea(mision, subtarea));
  }

  casilla.addEventListener("change", () => {
    marcarSubtarea(mision.id, subtarea.id, casilla.checked);
  });

  return item;
}

// Lista de sub-tareas: map convierte cada dato en un <li>
function crearListaSubtareas(mision) {
  const lista = document.createElement("ul");
  lista.className = "subtareas";

  const items = subtareasDe(mision).map((subtarea) => {
    return crearItemSubtarea(mision, subtarea);
  });
  lista.append(...items);

  return lista;
}

// Mini formulario dentro de la tarjeta para crear una sub-tarea
function crearFormSubtarea(mision) {
  const form = document.createElement("form");
  form.className = "form-subtarea";
  form.noValidate = true;

  const idTexto = `nueva-subtarea-${mision.id}`;
  const idFecha = `nueva-fecha-${mision.id}`;

  const labelTexto = document.createElement("label");
  labelTexto.htmlFor = idTexto;
  labelTexto.className = "visually-hidden";
  labelTexto.textContent = "Nueva sub-tarea";

  const inputTexto = document.createElement("input");
  inputTexto.type = "text";
  inputTexto.id = idTexto;
  inputTexto.placeholder = "Nueva sub-tarea";
  inputTexto.autocomplete = "off";

  const labelFecha = document.createElement("label");
  labelFecha.htmlFor = idFecha;
  labelFecha.className = "visually-hidden";
  labelFecha.textContent = "Fecha límite de la sub-tarea (opcional)";

  const inputFecha = document.createElement("input");
  inputFecha.type = "date";
  inputFecha.id = idFecha;

  const boton = document.createElement("button");
  boton.type = "submit";
  boton.className = "btn btn--agregar";
  boton.textContent = "+ Agregar";

  const error = document.createElement("p");
  error.className = "form-error";

  form.append(labelTexto, inputTexto, labelFecha, inputFecha, boton, error);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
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

// Botones para editar o borrar la misión completa
function crearAccionesMision(mision) {
  const acciones = document.createElement("div");
  acciones.className = "mision__acciones";

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.className = "btn btn--chico";
  btnEditar.textContent = "Editar misión";
  btnEditar.addEventListener("click", () => {
    abrirEdicionMision(mision.id);
  });

  const btnBorrar = document.createElement("button");
  btnBorrar.type = "button";
  btnBorrar.className = "btn btn--chico btn--borrar";
  btnBorrar.textContent = "Borrar misión";
  btnBorrar.addEventListener("click", () => {
    borrarMision(mision.id);
  });

  acciones.append(btnEditar, btnBorrar);
  return acciones;
}

/* ============================================================
   10) CAMBIAR DATOS
   find() busca por id. filter() arma una lista nueva sin el borrado.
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
  renderizarMisiones();
}

function editarSubtarea(misionId, subtareaId, texto, fechaLimite) {
  const mision = misiones.find((item) => item.id === misionId);
  if (!mision) {
    return;
  }

  const subtarea = subtareasDe(mision).find((item) => item.id === subtareaId);
  if (!subtarea) {
    return;
  }

  subtarea.texto = texto;
  subtarea.fechaLimite = fechaLimite;
  subtareaEditandoId = null;
  guardarMisiones();
  renderizarMisiones();
}

function borrarSubtarea(misionId, subtareaId) {
  const mision = misiones.find((item) => item.id === misionId);
  if (!mision) {
    return;
  }

  const acepta = confirm("¿Borrar esta sub-tarea? Los puntos ganados se conservan.");
  if (!acepta) {
    return;
  }

  // Si era una sub-tarea completada, esos puntos no se pierden
  puntosConservados += puntosAConservarAlBorrarSubtarea(mision, subtareaId);
  mision.subtareas = subtareasDe(mision).filter((subtarea) => subtarea.id !== subtareaId);

  if (subtareaEditandoId === subtareaId) {
    subtareaEditandoId = null;
  }

  guardarMisiones();
  renderizarMisiones();
}

function borrarMision(misionId) {
  const mision = misiones.find((item) => item.id === misionId);
  if (!mision) {
    return;
  }

  const acepta = confirm("¿Borrar esta misión? Los puntos ganados se conservan.");
  if (!acepta) {
    return;
  }

  puntosConservados += puntosDeMision(mision);
  misiones = misiones.filter((item) => item.id !== misionId);

  if (misionEditandoId === misionId) {
    cerrarFormularioMision();
  }

  guardarMisiones();
  renderizarMisiones();
}

/* ============================================================
   11) FORMULARIO: CREAR O EDITAR
   querySelector busca los campos. find() localiza la misión.
   ============================================================ */

function leerDatosFormularioMision() {
  return {
    nombre: document.querySelector("#nombre-mision").value.trim(),
    cada: Number(document.querySelector("#repeticion-cada").value),
    unidad: document.querySelector("#repeticion-unidad").value,
    puntos: Number(document.querySelector("#puntos-x").value),
    cadaSubtareas: Number(document.querySelector("#subtareas-y").value),
    fechaLimiteTexto: document.querySelector("#fecha-limite").value.trim(),
  };
}

function prepararFormularioCrear() {
  misionEditandoId = null;
  formMision.reset();
  formError.textContent = "";
  formTitulo.textContent = "Nueva misión";
  btnGuardarMision.textContent = "Crear misión";
  btnCancelarEdicion.hidden = true;
}

function abrirEdicionMision(misionId) {
  const mision = misiones.find((item) => item.id === misionId);
  if (!mision) {
    return;
  }

  misionEditandoId = misionId;
  formError.textContent = "";
  formTitulo.textContent = "Editar misión";
  btnGuardarMision.textContent = "Guardar cambios";
  btnCancelarEdicion.hidden = false;

  // Rellena el formulario con los datos actuales de la misión
  document.querySelector("#nombre-mision").value = mision.nombre;
  document.querySelector("#repeticion-cada").value = String(mision.repeticion.cada);
  document.querySelector("#repeticion-unidad").value = mision.repeticion.unidad;
  document.querySelector("#puntos-x").value = String(mision.reglaPuntos.puntos);
  document.querySelector("#subtareas-y").value = String(mision.reglaPuntos.cadaSubtareas);
  document.querySelector("#fecha-limite").value = mision.fechaLimite || "";

  formMision.hidden = false;
  formMision.scrollIntoView({ block: "nearest" });
  document.querySelector("#nombre-mision").focus();
}

function cerrarFormularioMision() {
  prepararFormularioCrear();
  formMision.hidden = true;
}

/* ============================================================
   12) DIBUJAR TODAS LAS MISIONES
   Borra la lista y la vuelve a armar desde el arreglo misiones.
   Así la pantalla siempre coincide con los datos.
   ============================================================ */
function crearTarjetaMision(mision, abierta) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "mision";

  const misionVencida = estaVencida(mision.fechaLimite);
  if (misionVencida) {
    tarjeta.classList.add("mision--vencida");
  }

  const detalle = document.createElement("details");
  detalle.className = "mision__detalle";
  detalle.dataset.misionId = mision.id;
  detalle.open = Boolean(abierta);

  const resumen = document.createElement("summary");
  resumen.className = "mision__resumen";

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

  resumen.append(
    titulo,
    crearBarraProgreso(mision),
    metaRepeticion,
    metaPuntos,
    metaFecha
  );

  if (misionVencida) {
    resumen.appendChild(crearMarcaVencida());
  }

  const cuerpo = document.createElement("div");
  cuerpo.className = "mision__cuerpo";
  cuerpo.append(crearListaSubtareas(mision), crearFormSubtarea(mision));

  detalle.append(resumen, cuerpo);
  tarjeta.append(detalle, crearAccionesMision(mision));
  return tarjeta;
}

function renderizarMisiones() {
  const idsAbiertos = Array.from(
    listaMisiones.querySelectorAll("details[open]")
  ).map((detalle) => detalle.dataset.misionId);

  // Si se estaba editando una sub-tarea, deja esa tarjeta abierta
  if (subtareaEditandoId) {
    const misionDeEdicion = misiones.find((mision) => {
      return subtareasDe(mision).some((subtarea) => subtarea.id === subtareaEditandoId);
    });
    if (misionDeEdicion && !idsAbiertos.includes(misionDeEdicion.id)) {
      idsAbiertos.push(misionDeEdicion.id);
    }
  }

  listaMisiones.replaceChildren();

  const tarjetas = misiones.map((mision) => {
    return crearTarjetaMision(mision, idsAbiertos.includes(mision.id));
  });
  listaMisiones.append(...tarjetas);

  actualizarPuntosTotales();
}

/* ============================================================
   13) EVENTOS DE LA PÁGINA
   Se ejecutan cuando el usuario hace clic o envía un formulario.
   ============================================================ */

formMision.hidden = true;

btnNuevaMision.addEventListener("click", () => {
  if (!formMision.hidden && misionEditandoId === null) {
    formMision.hidden = true;
    formError.textContent = "";
    return;
  }

  prepararFormularioCrear();
  formMision.hidden = false;
});

btnCancelarEdicion.addEventListener("click", () => {
  cerrarFormularioMision();
});

formMision.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";

  const datos = leerDatosFormularioMision();
  const error = validarDatosMision(datos);
  if (error !== "") {
    formError.textContent = error;
    return;
  }

  const fechaLimite = datos.fechaLimiteTexto === "" ? null : datos.fechaLimiteTexto;

  if (misionEditandoId) {
    const mision = misiones.find((item) => item.id === misionEditandoId);
    if (mision) {
      // Conserva subtareas, ultimaRepeticion y puntosAcumulados
      aplicarEdicionMision(mision, {
        nombre: datos.nombre,
        cada: datos.cada,
        unidad: datos.unidad,
        puntos: datos.puntos,
        cadaSubtareas: datos.cadaSubtareas,
        fechaLimite,
      });
    }
  } else {
    misiones.push({
      id: crearIdUnico(),
      nombre: datos.nombre,
      repeticion: { cada: datos.cada, unidad: datos.unidad },
      reglaPuntos: { puntos: datos.puntos, cadaSubtareas: datos.cadaSubtareas },
      fechaLimite,
      subtareas: [],
      ultimaRepeticion: new Date().toISOString(),
      puntosAcumulados: 0,
    });
  }

  guardarMisiones();
  cerrarFormularioMision();
  renderizarMisiones();
});

/* ============================================================
   14) PRIMERA CARGA
   Primero se leen los datos guardados; después se pinta la lista.
   ============================================================ */
cargarMisiones();
misiones.forEach((mision) => {
  procesarRepeticionMision(mision);
});
guardarMisiones();
renderizarMisiones();
