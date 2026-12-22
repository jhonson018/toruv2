# Toru · fases

Registro de fases del proyecto web (HTML, CSS, JS puro + `localStorage` + GitHub Pages).

## Fase 0 — Experimentos (cerrada)

Antes de la base del repo se probaron fechas en JavaScript.

**Hallazgo:** la zona horaria importa. Si se arma o se interpreta una fecha en **UTC** sin cuidar la hora local, el día mostrado puede ser el de ayer o mañana según dónde estés. Para “hoy” en la UI hay que usar la fecha **local** del navegador (por ejemplo `toLocaleDateString` con locale `es-ES`).

## Fase 1 — Base del proyecto (cerrada)

Cascarón de la app:

- Estructura en `index.html` (cabecera, resumen, lista de misiones, navegación)
- Tokens y estilo oscuro en `css/styles.css`
- Script mínimo en `js/app.js` (`console.log` de carga + fecha de hoy en español)
- Documentación: `README.md`, `AGENTS.md` y este archivo

### Qué aprendí

- Aprendí a llamar elementos del DOM desde JavaScript usando `document.getElementById` para mostrar la fecha en pantalla.
- Aprendí a cambiar los colores de toda la app desde un solo lugar usando variables CSS en `:root`.
- Aprendí a crear y clonar un repositorio de GitHub, organizar carpetas (`css`, `js`, `docs`) y subir cambios con `git add`, `commit` y `push`.
- Aprendí a publicar una web en vivo usando GitHub Pages.

## Fase 2 — Misión MVP (cerrada)

### Bloque 1 — Maqueta HTML/CSS

MVP en pantalla: encabezado + fecha, contador de puntos en 0, una tarjeta de misión con barra de progreso y 3 subtareas con casillas. Sin lógica de puntos ni `localStorage` todavía.

### Bloque 2 — Puntos y barra

Objeto de misión en JS, `calcularPuntos` / porcentaje, y casillas conectadas: marcar suma 10 pts y sube la barra; desmarcar resta y la baja.

### Bloque 3 — Guardado en localStorage

Al marcar o desmarcar se guarda misión y puntos. Al recargar (F5) se leen y se pintan casillas, barra y puntos. Si los datos están dañados, `try/catch` ignora el guardado y arranca en limpio.

## Qué aprendí en la Fase 2 

Aprendi funciones bucles captura de errores eventos.

## Fase 3 — Crear misiones (cerrada)

### Bloque 1 — Maqueta HTML/CSS

Se quita la misión de ejemplo fija. Quedan el encabezado, los puntos, el botón “+ Nueva misión”, el formulario `#form-mision` y el contenedor vacío `#lista-misiones` para dibujar tarjetas desde JS. Aún no hay lógica de crear ni guardar misiones.

### Bloque 2 — Crear y dibujar

Arreglo `misiones`, validación del formulario con `if...else`, `submit` + `preventDefault`, ID único, `calcularPuntosMision` en `window`, y `renderizarMisiones()` para pintar tarjetas (o el estado vacío).

### Bloque 3 — Guardado en localStorage

Clave `toru_misiones_v1`. Cada misión nueva se guarda con `JSON.stringify`. Al abrir la página se carga con `JSON.parse` dentro de `try/catch` y se valida con `Array.isArray`. Con F5 siguen todas las misiones creadas.

## Qué aprendí en la Fase 3

Aprendi a implementar la validación del formulario en el evento `submit` usando `preventDefault`, separé la fórmula de puntos con `Math.floor` y dejé el renderizado dinámico de las tarjetas

## Fase 4 — Sub-tareas (cerrada)

Dentro de cada tarjeta se pueden agregar sub-tareas (nombre obligatorio y fecha límite opcional) y marcarlas como hechas. La barra muestra el avance (`hechas / total`) y los puntos se recalculan solos con la regla de la misión. Al marcar, agregar o recargar, `localStorage` conserva las sub-tareas. `find()` localiza misión y sub-tarea por `id`.

## Qué aprendí en la Fase 4 5 6 7 8

Aprendi arrays, functions, el evento cahnge manejo de errores guardar datos en el navegador de forma local.
