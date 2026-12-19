console.log("A la Batalla");

const fechaHoy = document.getElementById("fecha-hoy");

fechaHoy.textContent = new Date().toLocaleDateString("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const mision = {
  titulo: "Rutina de la semana",
  subtareas: [
    { id: "subtarea-1", texto: "Revisar panel frontal", completada: false },
    { id: "subtarea-2", texto: "Ajustar enlace de datos", completada: false },
    { id: "subtarea-3", texto: "Confirmar señal estable", completada: false },
  ],
};

const CLAVE_GUARDADO = "toru-mision";

// Lógica pura: no toca el HTML (útil para probar en consola)
function calcularPuntos(subtareas) {
  let puntos = 0;
  for (const subtarea of subtareas) {
    if (subtarea.completada) {
      puntos += 10;
    }
  }
  return puntos;
}

function calcularPorcentaje(subtareas) {
  if (subtareas.length === 0) {
    return 0;
  }
  const hechas = subtareas.filter((subtarea) => subtarea.completada).length;
  return (hechas / subtareas.length) * 100;
}

window.calcularPuntos = calcularPuntos;

const puntosTotales = document.getElementById("puntos-totales");
const barraProgreso = document.getElementById("barra-progreso");
const progresoTexto = document.getElementById("progreso-texto");

function actualizarPantalla() {
  const hechas = mision.subtareas.filter((subtarea) => subtarea.completada).length;

  puntosTotales.textContent = String(calcularPuntos(mision.subtareas));
  barraProgreso.style.width = `${calcularPorcentaje(mision.subtareas)}%`;
  progresoTexto.textContent = `${hechas} / ${mision.subtareas.length}`;
}

function guardarEstado() {
  const estado = {
    mision,
    puntos: calcularPuntos(mision.subtareas),
  };
  localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(estado));
}

function cargarEstado() {
  const texto = localStorage.getItem(CLAVE_GUARDADO);
  if (!texto) {
    return;
  }

  try {
    const estado = JSON.parse(texto);
    if (!estado || !estado.mision || !Array.isArray(estado.mision.subtareas)) {
      return;
    }

    estado.mision.subtareas.forEach((guardada) => {
      const actual = mision.subtareas.find((subtarea) => subtarea.id === guardada.id);
      if (actual) {
        actual.completada = Boolean(guardada.completada);
      }
    });
  } catch (error) {
    // Datos dañados: se ignora lo guardado y se empieza en blanco
    console.log("No se pudo leer el guardado; se usa el estado inicial.");
  }
}

function pintarCasillas() {
  mision.subtareas.forEach((subtarea) => {
    const casilla = document.getElementById(subtarea.id);
    casilla.checked = subtarea.completada;
  });
}

cargarEstado();
pintarCasillas();
actualizarPantalla();

mision.subtareas.forEach((subtarea) => {
  const casilla = document.getElementById(subtarea.id);

  casilla.addEventListener("change", () => {
    subtarea.completada = casilla.checked;
    actualizarPantalla();
    guardarEstado();
  });
});
