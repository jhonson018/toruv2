# Toru · fases

Registro de fases del proyecto web (HTML, CSS, JS puro + `localStorage` + GitHub Pages).

## Fase 0 — Experimentos (cerrada)

Antes de la base del repo se probaron fechas en JavaScript.

**Hallazgo:** la zona horaria importa. Si se arma o se interpreta una fecha en **UTC** sin cuidar la hora local, el día mostrado puede ser el de ayer o mañana según dónde estés. Para “hoy” en la UI hay que usar la fecha **local** del navegador (por ejemplo `toLocaleDateString` con locale `es-ES`).

## Fase 1 — Base del proyecto

Cascarón de la app:

- Estructura en `index.html` (cabecera, resumen, lista de misiones, navegación)
- Tokens y estilo oscuro en `css/styles.css`
- Script mínimo en `js/app.js` (`console.log` de carga + fecha de hoy en español)
- Documentación: `README.md`, `AGENTS.md` y este archivo

## Qué aprendí en la Fase 1
