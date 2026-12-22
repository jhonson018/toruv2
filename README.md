# Toru

App web de misiones diarias con estética de videojuego oscuro. Proyecto de aprendizaje y portafolio: creas misiones con repetición, regla de puntos y fecha límite opcional; se guardan en el navegador.

Hasta la **Fase 8** el MVP permite estas 5 acciones:

1. Crear una misión (repetición, regla de puntos y fecha límite opcional).
2. Agregar y completar sub-tareas dentro de cada misión.
3. Ver progreso, puntos y avisos de vencida; las misiones se repiten solas al abrir Toru.
4. Editar una misión o una sub-tarea.
5. Borrar una misión o una sub-tarea, conservando los puntos ganados.

Los datos se guardan en el navegador (`localStorage`). La lógica pura está en `js/logica.js`.

**En vivo:** [https://jhonson018.github.io/toruv2/](https://jhonson018.github.io/toruv2/)

## Stack (v1)

- HTML, CSS y JavaScript puro (sin frameworks)
- Datos en `localStorage` del navegador
- Publicación en GitHub Pages

## Cómo abrirlo en local

1. Abre la carpeta del proyecto.
2. Sirve los archivos con un servidor estático simple, por ejemplo:

```bash
npx serve .
```

3. Entra a la URL que te muestre la terminal (suele ser `http://localhost:3000`).

También puedes abrir `index.html` directo en el navegador; un servidor local evita líos con rutas y caché.
