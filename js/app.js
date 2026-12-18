console.log("A la Batalla");

const fechaHoy = document.getElementById("fecha-hoy");

// Fecha local en español (ej. "viernes, 18 de diciembre de 2026")
fechaHoy.textContent = new Date().toLocaleDateString("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
