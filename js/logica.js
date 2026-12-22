/* ============================================================
   LÓGICA PURA DE TORU
   Estas funciones NO tocan el HTML ni el navegador.
   Reciben datos y devuelven o cambian esos datos.
   Así se pueden probar en la consola y reutilizar después.
   ============================================================ */

/* ------------------------------------------------------------
   PUNTOS
   Recibe cuántas sub-tareas hay hechas y la regla.
   Math.floor evita dar puntos a medias: 3 hechas con regla "cada 2"
   solo cuenta 1 grupo completo → 10 pts si la regla es 10 cada 2.
   ------------------------------------------------------------ */
function calcularPuntosMision(completadas, regla) {
  if (!regla || regla.cadaSubtareas <= 0) {
    return 0;
  }
  return Math.floor(completadas / regla.cadaSubtareas) * regla.puntos;
}

/* ------------------------------------------------------------
   FECHA VENCIDA
   fechaTexto llega como "YYYY-MM-DD" (o vacía).
   new Date("YYYY-MM-DD") interpreta esa cadena en UTC: en América
   eso puede caer en el día anterior. Por eso partimos el texto y
   armamos la fecha con año, mes y día LOCALES.
   Hoy NO cuenta como vencida.
   ------------------------------------------------------------ */
function estaVencida(fechaTexto, referencia = new Date()) {
  if (fechaTexto == null || String(fechaTexto).trim() === "") {
    return false;
  }

  const partes = String(fechaTexto).trim().split("-");
  if (partes.length !== 3) {
    return false;
  }

  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  if (!Number.isInteger(anio) || !Number.isInteger(mes) || !Number.isInteger(dia)) {
    return false;
  }

  const fechaLimite = new Date(anio, mes - 1, dia);
  const inicioDia = new Date(
    referencia.getFullYear(),
    referencia.getMonth(),
    referencia.getDate()
  );

  return fechaLimite < inicioDia;
}

/* ------------------------------------------------------------
   Ayudas internas (siguen sin tocar el HTML)
   ------------------------------------------------------------ */

function subtareasDeMision(mision) {
  return Array.isArray(mision.subtareas) ? mision.subtareas : [];
}

function contarCompletadasMision(mision) {
  return subtareasDeMision(mision).filter((subtarea) => subtarea.completada).length;
}

// Puntos de la misión = ciclos anteriores + el ciclo actual
function puntosDeMision(mision) {
  const acumulados = Number(mision.puntosAcumulados) || 0;
  return acumulados + calcularPuntosMision(contarCompletadasMision(mision), mision.reglaPuntos);
}

// Total del jugador = puntos guardados al borrar + puntos de las misiones vivas
function puntosTotalesJugador(listaMisiones, puntosConservados) {
  const lista = Array.isArray(listaMisiones) ? listaMisiones : [];
  const puntosPorMision = lista.map((mision) => puntosDeMision(mision));

  let total = Number(puntosConservados) || 0;
  for (const puntos of puntosPorMision) {
    total += puntos;
  }
  return total;
}

// true solo si el valor es 1, 2, 3... (no 0, no decimales, no texto)
function esEnteroPositivo(valor) {
  return Number.isInteger(valor) && valor > 0;
}

// Devuelve un texto de error, o "" si los datos están bien
function validarDatosMision(datos) {
  if (!datos || String(datos.nombre).trim() === "") {
    return "Escribe un nombre para la misión.";
  }
  if (!esEnteroPositivo(datos.cada)) {
    return "La repetición debe ser un número entero mayor que 0.";
  }
  if (datos.unidad !== "dias" && datos.unidad !== "horas") {
    return 'La unidad debe ser "dias" o "horas".';
  }
  if (!esEnteroPositivo(datos.puntos)) {
    return "Los puntos deben ser un número entero mayor que 0.";
  }
  if (!esEnteroPositivo(datos.cadaSubtareas)) {
    return "Las sub-tareas de la regla deben ser un número entero mayor que 0.";
  }
  return "";
}

// Acepta ISO ("2026-12-21T...") o milisegundos. Si no sirve, null.
function leerFechaRepeticion(valor) {
  if (valor == null || valor === "") {
    return null;
  }
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) {
    return null;
  }
  return fecha;
}

/* ------------------------------------------------------------
   REPETICIÓN
   Si ya pasó { cada, unidad } desde ultimaRepeticion:
   - suma los puntos del ciclo actual a puntosAcumulados
   - desmarca todas las sub-tareas
   - pone ultimaRepeticion en `ahora`
   Si la app estuvo cerrada varios ciclos, reinicia UNA sola vez
   y no suma puntos extra por los ciclos perdidos.
   ------------------------------------------------------------ */
function procesarRepeticionMision(mision, ahora = new Date()) {
  if (!mision || typeof mision !== "object") {
    return mision;
  }

  if (!Number.isFinite(Number(mision.puntosAcumulados))) {
    mision.puntosAcumulados = 0;
  } else {
    mision.puntosAcumulados = Number(mision.puntosAcumulados);
  }

  const ultima = leerFechaRepeticion(mision.ultimaRepeticion);
  if (!ultima) {
    mision.ultimaRepeticion = ahora.toISOString();
    return mision;
  }

  const repeticion = mision.repeticion || {};
  const cada = Number(repeticion.cada);
  const unidad = repeticion.unidad;
  if (!Number.isInteger(cada) || cada <= 0) {
    return mision;
  }
  if (unidad !== "dias" && unidad !== "horas") {
    return mision;
  }

  const siguiente = new Date(ultima.getTime());
  if (unidad === "dias") {
    siguiente.setDate(siguiente.getDate() + cada);
  } else {
    siguiente.setHours(siguiente.getHours() + cada);
  }

  if (ahora.getTime() < siguiente.getTime()) {
    return mision;
  }

  const puntosCiclo = calcularPuntosMision(
    contarCompletadasMision(mision),
    mision.reglaPuntos
  );
  mision.puntosAcumulados += puntosCiclo;

  subtareasDeMision(mision).forEach((subtarea) => {
    subtarea.completada = false;
  });

  mision.ultimaRepeticion = ahora.toISOString();
  return mision;
}

/* ------------------------------------------------------------
   EDITAR Y BORRAR
   Conservan los puntos ya ganados.
   ------------------------------------------------------------ */

// Cambia nombre, repetición, regla y fecha. No toca subtareas ni puntos.
function aplicarEdicionMision(mision, datos) {
  mision.nombre = String(datos.nombre).trim();
  mision.repeticion = { cada: datos.cada, unidad: datos.unidad };
  mision.reglaPuntos = { puntos: datos.puntos, cadaSubtareas: datos.cadaSubtareas };
  mision.fechaLimite = datos.fechaLimite;
  return mision;
}

// Si al borrar bajan los puntos de la misión, esa diferencia se conserva
function puntosAConservarAlBorrarSubtarea(mision, subtareaId) {
  const antes = puntosDeMision(mision);
  const copia = {
    puntosAcumulados: mision.puntosAcumulados,
    reglaPuntos: mision.reglaPuntos,
    subtareas: subtareasDeMision(mision).filter((subtarea) => subtarea.id !== subtareaId),
  };
  const despues = puntosDeMision(copia);
  return Math.max(0, antes - despues);
}

// En Node/Expo no existe window; en el navegador sí, y sirve para la consola
const raizGlobal = typeof globalThis !== "undefined" ? globalThis : null;
if (raizGlobal) {
  raizGlobal.calcularPuntosMision = calcularPuntosMision;
  raizGlobal.estaVencida = estaVencida;
  raizGlobal.procesarRepeticionMision = procesarRepeticionMision;
}
